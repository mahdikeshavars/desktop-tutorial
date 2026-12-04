"""AMO, AN-AMO (proposed) and baselines (PSO, GWO, WOA). Same FE budget for all."""
import numpy as np


class Problem:
    """Objective + bounds + exact FE counter. If `fg` (returns objective and constraint values g <= 0) is given,
    the problem also tracks the best feasible objective and the violation of the best penalised solution."""
    FEAS_TOL = 1e-4

    def __init__(self, f, lb, ub, dim, max_fes, fg=None, pen=1e8):
        self.f, self.lb, self.ub, self.dim = f, lb, ub, dim
        self.max_fes, self.fes, self.fg, self.pen = max_fes, 0, fg, pen
        self.best_feas_f, self.best_pen, self.best_viol = np.inf, np.inf, np.inf

    def eval(self, X):
        self.fes += X.shape[0]
        if self.fg is None:
            return self.f(X)
        f, g = self.fg(X)
        gp = np.maximum(g, 0)
        F = f + self.pen * np.sum(gp ** 2, axis=1)
        viol = gp.max(axis=1)
        ok = viol <= self.FEAS_TOL
        if ok.any():
            self.best_feas_f = min(self.best_feas_f, float(f[ok].min()))
        i = int(np.argmin(F))
        if F[i] < self.best_pen:
            self.best_pen, self.best_viol = float(F[i]), float(viol[i])
        return F

    def clip(self, X):
        return np.clip(X, self.lb, self.ub)


def amo(p, N=30, variant="base", r0=2, rmax=None, theta=2, patience=25, seed=None):
    """Animal Migration Optimization (merged with the author's baseline, src/amo_baseline.py).

    Migration : each individual picks ONE random ring neighbour (offset in [-r_i, r_i], self included)
                and moves x_i + delta * (x_nb - x_i), delta ~ N(0,1) (one scalar per individual).
    Updating  : Pa_i = (N - rank_i + 1) / N (best -> 1, worst -> 1/N); every coordinate is regenerated
                with probability 1 - Pa_i as x_r1 + rand*(x_best - x_i) + rand*(x_r2 - x_i),
                r1, r2, i all different. Greedy selection in both phases.
    FEs are counted exactly (only evaluated individuals count), the loop stops when the budget is spent.
    variant: 'base' fixed r=r0=2 (original: 5 candidates) | 'time' r decays with FE progress |
             'an' success -> r-1, failure -> r+1 | 'an_time' 'an' capped by the time bound |
             'an_inv' success -> r+1, failure -> r-1 |
             'rand' radius drawn uniformly from {1..r_max} for every individual at every iteration |
             'ans' AN-AMO-S: success counter s_i with threshold theta (the radius may shrink only when s_i >= theta),
                   delta clipped to [-r_i, r_i], and all radii reset to r_max after `patience` iterations without
                   improvement of the best solution.
    Fixed radius r0 other than 2 (variant 'base', r0=4) gives the 'AMO-fixed' control.
    """
    rng = np.random.default_rng(seed)
    D = p.dim
    rmax = rmax or max(2, N // 4)
    idx = np.arange(N)
    X = p.lb + rng.random((N, D)) * (p.ub - p.lb)
    F = p.eval(X)
    r = np.full(N, r0, dtype=int)
    s_cnt = np.zeros(N, dtype=int)
    gbest, stag = F.min(), 0
    hist_fes, hist_best = [p.fes], [F.min()]
    while p.fes < p.max_fes:
        prog = p.fes / p.max_fes
        bound = max(1, int(round(rmax * (1 - prog) ** 2)))
        if variant == "time":
            r[:] = bound
        elif variant == "an_time":
            r = np.minimum(r, bound)
        elif variant == "rand":
            r = rng.integers(1, rmax + 1, N)
        # ---- migration: random neighbour on the ring ----
        nb = (idx + rng.integers(-r, r + 1)) % N
        delta = rng.standard_normal((N, 1))
        if variant == "ans":
            delta = np.clip(delta, -r[:, None], r[:, None])
        Xn = p.clip(X + delta * (X[nb] - X))
        Fn = p.eval(Xn)
        imp = Fn < F
        X[imp], F[imp] = Xn[imp], Fn[imp]
        if variant in ("an", "an_time"):
            r = np.where(imp, np.maximum(1, r - 1), np.minimum(rmax, r + 1))
        elif variant == "an_inv":
            r = np.where(imp, np.minimum(rmax, r + 1), np.maximum(1, r - 1))
        elif variant == "ans":
            s_cnt = np.where(imp, s_cnt + 1, 0)
            dec = imp & (s_cnt >= theta)
            r = np.where(dec, np.maximum(1, r - 1), np.where(~imp, np.minimum(rmax, r + 1), r))
            s_cnt = np.where(dec, 0, s_cnt)
        # ---- population updating ----
        rank = np.argsort(np.argsort(F)) + 1
        Pa = (N - rank + 1) / N
        best = X[np.argmin(F)]
        a = rng.integers(0, N - 1, N); a += a >= idx                  # r1 != i
        lo, hi = np.minimum(idx, a), np.maximum(idx, a)
        b = rng.integers(0, N - 2, N); b += b >= lo; b += b >= hi     # r2 != i, r1
        cand = X[a] + rng.random((N, D)) * (best - X) + rng.random((N, D)) * (X[b] - X)
        mask = rng.random((N, D)) > Pa[:, None]
        rows = np.where(mask.any(1))[0]
        if len(rows):
            Xn = p.clip(np.where(mask[rows], cand[rows], X[rows]))
            Fn = p.eval(Xn)
            imp = Fn < F[rows]
            X[rows[imp]], F[rows[imp]] = Xn[imp], Fn[imp]
        hist_fes.append(p.fes); hist_best.append(F.min())
        if variant == "ans":                                          # stagnation safeguard
            if F.min() < gbest:
                gbest, stag = F.min(), 0
            else:
                stag += 1
                if stag >= patience:
                    r[:] = rmax; s_cnt[:] = 0; stag = 0
    grid = np.linspace(0, p.max_fes, 501)                              # resample on a common FE grid
    k = np.clip(np.searchsorted(hist_fes, grid, side="right") - 1, 0, len(hist_best) - 1)
    return F.min(), np.array(hist_best)[k]


def pso(p, N=30, seed=None):
    rng = np.random.default_rng(seed)
    D = p.dim
    T = p.max_fes // N
    X = p.lb + rng.random((N, D)) * (p.ub - p.lb)
    V = np.zeros((N, D))
    F = p.eval(X)
    pb, pf = X.copy(), F.copy()
    g, gf = pb[pf.argmin()].copy(), pf.min()
    vmax = 0.2 * (p.ub - p.lb)
    hist = [gf]
    for t in range(T - 1):
        w = 0.9 - 0.5 * t / T
        V = np.clip(w * V + 2 * rng.random((N, D)) * (pb - X)
                    + 2 * rng.random((N, D)) * (g - X), -vmax, vmax)
        X = p.clip(X + V)
        F = p.eval(X)
        m = F < pf
        pb[m], pf[m] = X[m], F[m]
        if pf.min() < gf:
            gf, g = pf.min(), pb[pf.argmin()].copy()
        hist.append(gf)
    return gf, np.array(hist)


def gwo(p, N=30, seed=None):
    rng = np.random.default_rng(seed)
    D = p.dim
    T = p.max_fes // N
    X = p.lb + rng.random((N, D)) * (p.ub - p.lb)
    F = p.eval(X)
    hist = []
    for t in range(T):
        o = np.argsort(F)
        L = X[o[:3]]
        a = 2 - 2 * t / T
        hist.append(F[o[0]])
        Xn = np.zeros_like(X)
        for k in range(3):
            A = 2 * a * rng.random((N, D)) - a
            C = 2 * rng.random((N, D))
            Xn += (L[k] - A * np.abs(C * L[k] - X)) / 3
        X = p.clip(Xn)
        if t < T - 1:
            F = p.eval(X)
    return min(hist), np.array(hist)


def woa(p, N=30, seed=None):
    rng = np.random.default_rng(seed)
    D = p.dim
    T = p.max_fes // N
    X = p.lb + rng.random((N, D)) * (p.ub - p.lb)
    F = p.eval(X)
    best, bf = X[F.argmin()].copy(), F.min()
    hist = [bf]
    for t in range(T - 1):
        a = 2 - 2 * t / T
        a2 = -1 - t / T
        A = 2 * a * rng.random((N, 1)) - a
        C = 2 * rng.random((N, D))
        l = (a2 - 1) * rng.random((N, 1)) + 1
        pr = rng.random((N, 1))
        Xr = X[rng.integers(0, N, N)]
        explore = (pr < 0.5) & (np.abs(A) >= 1)
        exploit = (pr < 0.5) & (np.abs(A) < 1)
        Xn = np.where(explore, Xr - A * np.abs(C * Xr - X),
             np.where(exploit, best - A * np.abs(C * best - X),
                      np.abs(best - X) * np.exp(l) * np.cos(2 * np.pi * l) + best))
        X = p.clip(Xn)
        F = p.eval(X)
        if F.min() < bf:
            bf, best = F.min(), X[F.argmin()].copy()
        hist.append(bf)
    return bf, np.array(hist)


def de(p, N=30, F_=0.5, CR=0.9, seed=None):
    """Classic DE/rand/1/bin (Storn & Price, 1997)."""
    rng = np.random.default_rng(seed)
    D = p.dim
    T = p.max_fes // N
    X = p.lb + rng.random((N, D)) * (p.ub - p.lb)
    F = p.eval(X)
    hist = [F.min()]
    idx = np.arange(N)
    for t in range(T - 1):
        a = rng.integers(0, N - 1, N); a += a >= idx
        lo, hi = np.minimum(idx, a), np.maximum(idx, a)
        b = rng.integers(0, N - 2, N); b += b >= lo; b += b >= hi
        c = rng.integers(0, N - 3, N)
        for v in np.sort(np.stack([idx, a, b]), 0): c += c >= v
        V = X[a] + F_ * (X[b] - X[c])
        cross = rng.random((N, D)) < CR
        cross[idx, rng.integers(0, D, N)] = True
        U = p.clip(np.where(cross, V, X))
        FU = p.eval(U)
        m = FU <= F
        X[m], F[m] = U[m], FU[m]
        hist.append(F.min())
    return F.min(), np.array(hist)

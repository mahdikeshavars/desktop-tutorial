"""Vectorised AMO with switchable implementation choices (for diagnosing differences)."""
import numpy as np

def amo_flex(f, D, lb, ub, N=30, iters=500, nb="mean", delta="scalar", upd="dim", pa="paper", r=2, seed=None):
    rng = np.random.default_rng(seed)
    X = rng.uniform(lb, ub, (N, D)); F = f(X); idx = np.arange(N)
    for _ in range(iters):
        off = rng.integers(-r, r + 1, N)
        if nb == "random":
            m = X[(idx + off) % N]
        else:
            P = np.concatenate([X[-r:], X, X[:r]]); C = np.vstack([np.zeros((1, D)), np.cumsum(P, 0)])
            m = (C[idx + 2 * r + 1] - C[idx]) / (2 * r + 1)
        d = rng.standard_normal((N, 1)) if delta == "scalar" else rng.standard_normal((N, D))
        Xn = np.clip(X + d * (m - X), lb, ub); Fn = f(Xn); k = Fn < F; X[k], F[k] = Xn[k], Fn[k]
        rank = np.argsort(np.argsort(F)) + 1
        p = (N - rank + 1) / N if pa == "paper" else (N - rank) / N
        best = X[F.argmin()]
        a = rng.integers(0, N - 1, N); a += a >= idx
        lo, hi = np.minimum(idx, a), np.maximum(idx, a)
        b = rng.integers(0, N - 2, N); b += b >= lo; b += b >= hi
        cand = X[a] + rng.random((N, D)) * (best - X) + rng.random((N, D)) * (X[b] - X)
        if upd == "dim": mask = rng.random((N, D)) > p[:, None]; Xn = np.where(mask, cand, X)
        else: mask = (rng.random(N) > p)[:, None]; Xn = np.where(mask, cand, X)
        Xn = np.clip(Xn, lb, ub); Fn = f(Xn); k = (Fn < F) & mask.any(1); X[k], F[k] = Xn[k], Fn[k]
    return F.min()

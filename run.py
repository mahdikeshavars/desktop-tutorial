"""Run algorithms x problems x 30 independent runs and merge into ../results/raw.pkl.
Usage: python run.py [--algs a,b,c|all] [--probs nonENG|ENG|all] [--runs 30]
Problems: F1-F13 (D=30), F14-F23 (fixed dimension), E1-E3 (constrained engineering, feasibility tracked).
Every method gets the same budget (30,000 FEs, N = 30)."""
import sys, os, pickle, time, argparse
import numpy as np
sys.path.insert(0, "../src")
from benchmarks import BENCH, ENG_FG
from algorithms import Problem, amo, pso, gwo, woa, de

N, MAX_FES = 30, 30000
ALGS = {
    "PSO": lambda p, s: pso(p, N, seed=s),
    "DE": lambda p, s: de(p, N, seed=s),
    "GWO": lambda p, s: gwo(p, N, seed=s),
    "WOA": lambda p, s: woa(p, N, seed=s),
    "AMO": lambda p, s: amo(p, N, "base", seed=s),
    "AMO-fixed": lambda p, s: amo(p, N, "base", r0=4, seed=s),
    "AMO-rand": lambda p, s: amo(p, N, "rand", seed=s),
    "AMO-time": lambda p, s: amo(p, N, "time", seed=s),
    "AN-AMO": lambda p, s: amo(p, N, "an", seed=s),
    "AN-AMO-T": lambda p, s: amo(p, N, "an_time", seed=s),
    "AN-AMO-inv": lambda p, s: amo(p, N, "an_inv", seed=s),
    "AN-AMO-S": lambda p, s: amo(p, N, "ans", seed=s),
}
if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--algs", default="all"); ap.add_argument("--probs", default="all"); ap.add_argument("--runs", type=int, default=30)
    a = ap.parse_args()
    algs = list(ALGS) if a.algs == "all" else a.algs.split(",")
    probs = [k for k in BENCH if (a.probs == "all" or (a.probs == "ENG") == (BENCH[k][5] == "ENG"))]
    path = "../results/raw.pkl"
    res = pickle.load(open(path, "rb")) if os.path.exists(path) else {}
    t0 = time.time()
    for fn in probs:
        f, lb, ub, dim, fopt, grp = BENCH[fn]
        for an in algs:
            finals, curves, times, feas = [], [], [], []
            for run in range(a.runs):
                p = Problem(f, lb, ub, dim, MAX_FES, fg=ENG_FG.get(fn))
                t1 = time.perf_counter()
                best, h = ALGS[an](p, 1000 + run)           # fixed seeds -> reproducible
                times.append(time.perf_counter() - t1)
                if grp == "ENG":                             # report the best FEASIBLE objective found
                    ok = np.isfinite(p.best_feas_f)
                    feas.append(ok and p.best_viol <= Problem.FEAS_TOL)
                    best = p.best_feas_f if ok else best
                finals.append(best); curves.append(h)
            L = min(len(c) for c in curves)
            extra = {"feasible_final": np.array(feas)} if grp == "ENG" else None
            res[(fn, an)] = (np.array(finals), np.mean([c[:L] for c in curves], 0), float(np.mean(times)), extra)
        print(fn, f"{time.time()-t0:.0f}s", flush=True)
        pickle.dump(res, open(path, "wb"))
    print("DONE", flush=True)

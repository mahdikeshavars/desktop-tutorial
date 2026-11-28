"""Run all algorithms x benchmarks x 30 independent runs. Usage: python run.py [runs]"""
import sys, pickle, time
import numpy as np
sys.path.insert(0, "../src")
from benchmarks import BENCH
from algorithms import Problem, amo, pso, gwo, woa

RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 30
DIM, N, MAX_FES = 30, 30, 30000
ALGS = {
    "PSO": lambda p, s: pso(p, N, seed=s),
    "GWO": lambda p, s: gwo(p, N, seed=s),
    "WOA": lambda p, s: woa(p, N, seed=s),
    "AMO": lambda p, s: amo(p, N, "base", seed=s),
    "AMO-time": lambda p, s: amo(p, N, "time", seed=s),
    "AN-AMO": lambda p, s: amo(p, N, "an", seed=s),
    "AN-AMO-T": lambda p, s: amo(p, N, "an_time", seed=s),
    "AN-AMO-inv": lambda p, s: amo(p, N, "an_inv", seed=s),
}
res = {}
t0 = time.time()
for fn, (f, lb, ub, fopt, typ) in BENCH.items():
    for an, alg in ALGS.items():
        finals, curves = [], []
        for run in range(RUNS):
            p = Problem(f, lb, ub, DIM, MAX_FES)
            best, h = alg(p, 1000 + run)           # fixed seeds -> reproducible
            finals.append(best); curves.append(h)
        L = min(len(c) for c in curves)
        res[(fn, an)] = (np.array(finals), np.mean([c[:L] for c in curves], 0))
    print(fn, f"{time.time()-t0:.0f}s", flush=True)
pickle.dump(res, open("../results/raw.pkl", "wb"))

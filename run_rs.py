"""CEC-style shifted/rotated suite (own data, see src/benchmarks_rs.py), D = 10, 30, 50, MaxFEs = 10000*D, 30 runs.
Checkpoints after every (function, dimension)."""
import sys, os, pickle, time
import numpy as np
sys.path.insert(0, "../src")
from benchmarks_rs import make_rs
from algorithms import Problem, amo, pso, gwo, woa, de
N = 30
FUNCS_BY_DIM = {10: ["RS1", "RS3", "RS4", "RS6", "RS8"], 30: ["RS1", "RS3", "RS4", "RS6", "RS8"], 50: ["RS1", "RS4", "RS8"]}   # D=50 reduced to 3 functions (time)
DIMS = [10, 30, 50]
ALGS = {"PSO": lambda p, s: pso(p, N, seed=s), "DE": lambda p, s: de(p, N, seed=s), "GWO": lambda p, s: gwo(p, N, seed=s),
        "WOA": lambda p, s: woa(p, N, seed=s), "AMO": lambda p, s: amo(p, N, "base", seed=s),
        "AMO-fixed": lambda p, s: amo(p, N, "base", r0=4, seed=s), "AMO-rand": lambda p, s: amo(p, N, "rand", seed=s),
        "AN-AMO-S": lambda p, s: amo(p, N, "ans", seed=s)}
path = "../results/raw_rs.pkl"
res = pickle.load(open(path, "rb")) if os.path.exists(path) else {}
t0 = time.time()
for D in DIMS:
    for fn in FUNCS_BY_DIM[D]:
        if all((f"{fn}-D{D}", a) in res for a in ALGS): continue
        f = make_rs(fn, D)
        for an, alg in ALGS.items():
            finals, curves, times = [], [], []
            for run in range(30):
                p = Problem(f, -100, 100, D, 10000 * D)
                t1 = time.perf_counter(); best, h = alg(p, 1000 + run); times.append(time.perf_counter() - t1)
                finals.append(best); idx = np.linspace(0, len(h) - 1, 200).astype(int); curves.append(np.asarray(h)[idx])
            res[(f"{fn}-D{D}", an)] = (np.array(finals), np.mean(curves, 0), float(np.mean(times)), None)
        pickle.dump(res, open(path, "wb"))
        print(fn, D, f"{time.time()-t0:.0f}s", flush=True)
print("DONE", flush=True)

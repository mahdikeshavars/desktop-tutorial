"""One-factor-at-a-time sensitivity of AN-AMO-S (r_max, r_0, theta, patience) on six functions, 30 runs each."""
import sys, pickle
import numpy as np
sys.path.insert(0, "../src")
from benchmarks import BENCH
from algorithms import Problem, amo
FS = ["F1", "F3", "F5", "F9", "F10", "F11"]
BASE = dict(rmax=7, r0=2, theta=2, patience=25)
SET = {"default": {}, "rmax=3": dict(rmax=3), "rmax=5": dict(rmax=5), "rmax=10": dict(rmax=10), "r0=1": dict(r0=1), "r0=3": dict(r0=3),
       "theta=1": dict(theta=1), "theta=3": dict(theta=3), "theta=5": dict(theta=5), "patience=10": dict(patience=10), "patience=50": dict(patience=50)}
out = {}
for f in FS:
    fn, lb, ub, dim, _, _ = BENCH[f]
    for k, kw in SET.items():
        prm = {**BASE, **kw}
        v = []
        for run in range(30):
            p = Problem(fn, lb, ub, dim, 30000)
            v.append(amo(p, 30, "ans", r0=prm["r0"], rmax=prm["rmax"], theta=prm["theta"], patience=prm["patience"], seed=1000 + run)[0])
        out[(f, k)] = np.array(v)
    print(f, flush=True)
    pickle.dump({"settings": list(SET), "funcs": [x for x in FS if (x, "default") in out], "res": out}, open("../results/sensitivity.pkl", "wb"))
print("DONE", flush=True)

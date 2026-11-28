"""Compare the author's step-2 baseline (src/amo_baseline.py) with a vectorised re-implementation and
diagnose which implementation choices matter. Median final value over 10 seeds, 500 iterations, D=30."""
import sys
import numpy as np
sys.path.insert(0, "../src")
import amo_baseline as b
from amo_flex import amo_flex

fns = {"Sphere": (b.sphere, -5.12, 5.12), "Rastrigin": (b.rastrigin, -5.12, 5.12),
       "Ackley": (b.ackley, -32, 32), "Griewank": (b.griewank, -600, 600)}
cfgs = {"random nb, vector delta, per-individual update (= baseline spec)": dict(nb="random", delta="vector", upd="ind"),
        "random nb, vector delta, per-dimension update": dict(nb="random", delta="vector", upd="dim"),
        "random nb, scalar delta, per-individual update": dict(nb="random", delta="scalar", upd="ind"),
        "random nb, scalar delta, per-dimension update (= merged AMO)": dict(nb="random", delta="scalar", upd="dim"),
        "mean of neighbours, scalar delta, per-dimension update": dict(nb="mean", delta="scalar", upd="dim")}
S = 10
for n, (f, lo, hi) in fns.items():
    print(f"{n}: baseline code {np.median([b.amo(f, 30, 30, 500, lo, hi, seed=s)[1] for s in range(S)]):.2e}")
    vf = lambda X, f=f: np.array([f(x) for x in X])
    for c, kw in cfgs.items():
        print(f"    {c:<66s}{np.median([amo_flex(vf, 30, lo, hi, seed=100 + s, **kw) for s in range(S)]):.2e}")

"""Run the algorithms on the OFFICIAL CEC suites through the `opfunu` package (pip install opfunu).
NOT executed in the environment where this repository was prepared (no network, no official CEC data files),
so this script is untested there: check the opfunu class names/API for your installed version first.
Example:  python run_cec_opfunu.py --year 2017 --dim 30 --funcs 1,4,5,7,10 --runs 30
MaxFEs = 10000 * D, N = 30, same seeds and algorithms as the other experiments."""
import sys, argparse, pickle, importlib
import numpy as np
sys.path.insert(0, "../src")
from algorithms import Problem, amo, pso, gwo, woa, de

ap = argparse.ArgumentParser()
ap.add_argument("--year", default="2017"); ap.add_argument("--dim", type=int, default=30)
ap.add_argument("--funcs", default="1,4,5,7,10"); ap.add_argument("--runs", type=int, default=30)
a = ap.parse_args()
try:
    mod = importlib.import_module(f"opfunu.cec_based.cec{a.year}")
except ImportError:
    sys.exit("opfunu is not installed: pip install opfunu")
N = 30
ALGS = {"PSO": lambda p, s: pso(p, N, seed=s), "DE": lambda p, s: de(p, N, seed=s), "GWO": lambda p, s: gwo(p, N, seed=s),
        "WOA": lambda p, s: woa(p, N, seed=s), "AMO": lambda p, s: amo(p, N, "base", seed=s),
        "AMO-fixed": lambda p, s: amo(p, N, "base", r0=4, seed=s), "AMO-rand": lambda p, s: amo(p, N, "rand", seed=s),
        "AN-AMO-S": lambda p, s: amo(p, N, "ans", seed=s)}
res = {}
for k in [int(x) for x in a.funcs.split(",")]:
    func = getattr(mod, f"F{k}{a.year}")(ndim=a.dim)              # e.g. F12017(ndim=30)
    f = lambda X, func=func: np.array([func.evaluate(x) for x in np.atleast_2d(X)])
    for name, alg in ALGS.items():
        vals = []
        for run in range(a.runs):
            p = Problem(f, np.asarray(func.lb), np.asarray(func.ub), a.dim, 10000 * a.dim)
            vals.append(alg(p, 1000 + run)[0] - func.f_global)
        res[(f"CEC{a.year}-F{k}-D{a.dim}", name)] = np.array(vals)
        print(k, name, np.mean(vals), flush=True)
pickle.dump(res, open(f"../results/cec{a.year}_D{a.dim}.pkl", "wb"))

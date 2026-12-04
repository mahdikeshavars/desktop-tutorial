"""Check F14-F23 and E1-E3 against their known optimum values (evaluated at the published optimal solutions)."""
import sys
import numpy as np
sys.path.insert(0, "../src")
from benchmarks import BENCH, ENG_FG

X = {"F14": [-32, -32], "F15": [0.1928, 0.1908, 0.1231, 0.1358], "F16": [0.0898, -0.7126], "F17": [np.pi, 2.275],
     "F18": [0, -1], "F19": [0.114614, 0.555649, 0.852547], "F20": [0.20169, 0.150011, 0.476874, 0.275332, 0.311652, 0.6573],
     "F21": [4, 4, 4, 4], "F22": [4, 4, 4, 4], "F23": [4, 4, 4, 4], "E1": [0.051689, 0.356718, 11.288966],
     "E2": [0.7782, 0.3846, 40.3196, 200.0], "E3": [0.20573, 3.47049, 9.03662, 0.20573]}
for k, x in X.items():
    f, lb, ub, d, opt, g = BENCH[k]
    xa = np.array([x], float)
    if k in ENG_FG:                                   # objective and constraint violation of the published (rounded) optimum
        fo, g = ENG_FG[k](xa); v = fo[0]
        print(f"{k}: objective {v:.6g}, max violation {np.maximum(g, 0).max():.2e} (rounded published solution), reference {opt}")
    else:
        v = f(xa)[0]
    if k not in ENG_FG:
        print(f"{k}: f(x*) = {v:.6g}   reference {opt}   {'OK' if abs(v - opt) < max(2e-3 * abs(opt), 3e-3) else 'CHECK'}")

"""Create results/doc_data.json (table rows used by paper/make_paper.js)."""
import pickle, json
import numpy as np
from scipy.stats import ranksums
res = pickle.load(open("../results/raw.pkl", "rb"))
funcs = [f"F{i}" for i in range(1, 14)]
main = ["PSO", "GWO", "WOA", "AMO", "AN-AMO"]
rows = []
for f in funcs:
    m = [res[(f, a)][0].mean() for a in main]
    rows.append({"f": f, "best": int(np.argmin(m)),
                 "cells": [f"{res[(f, a)][0].mean():.2e} ± {res[(f, a)][0].std():.2e}" for a in main]})
pv = [round(float(ranksums(res[(f, "AN-AMO")][0], res[(f, "AMO")][0]).pvalue), 3) for f in funcs]
json.dump({"rows": rows, "pv": pv}, open("../results/doc_data.json", "w"))

"""Tables (mean/std), Wilcoxon rank-sum, Friedman mean ranks, convergence + box plots."""
import sys, pickle
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import ranksums, friedmanchisquare, rankdata
sys.path.insert(0, "../src")
from benchmarks import BENCH

res = pickle.load(open("../results/raw.pkl", "rb"))
funcs = list(BENCH)
REF = "AN-AMO"
main = ["PSO", "GWO", "WOA", "AMO", REF]
abl = ["AMO", "AMO-time", "AN-AMO", "AN-AMO-T", "AN-AMO-inv"]

def table(algs, name, ref=REF):
    lines = ["Func," + ",".join(f"{a}_mean,{a}_std" for a in algs) + ",W/T/L(vs ref)"]
    ranks = []
    for f in funcs:
        row, means = [], []
        for a in algs:
            x = res[(f, a)][0]; row += [f"{x.mean():.3e}", f"{x.std():.3e}"]; means.append(x.mean())
        ranks.append(rankdata(means))
        lines.append(f + "," + ",".join(row))
    ranks = np.array(ranks)
    mr = ranks.mean(0)
    lines.append("MeanRank," + ",".join(f"{r:.3f},-" for r in mr))
    stat, pval = friedmanchisquare(*[ranks[:, i] for i in range(len(algs))])
    lines.append(f"Friedman chi2={stat:.3f} p={pval:.4g}")
    # Wilcoxon rank-sum: AN-AMO vs each other (alpha=0.05); '+' AN-AMO better, '-' worse, '=' no sig. diff
    lines.append(f"\nWilcoxon rank-sum (reference {ref}): func,algo,p,symbol")
    wtl = {a: [0, 0, 0] for a in algs if a != ref}
    for f in funcs:
        for a in algs:
            if a == ref: continue
            x, y = res[(f, ref)][0], res[(f, a)][0]
            if np.array_equal(x, y): p, s = 1.0, "="
            else:
                p = ranksums(x, y).pvalue
                s = "=" if p >= 0.05 else ("+" if x.mean() < y.mean() else "-")
            wtl[a][{"+": 0, "=": 1, "-": 2}[s]] += 1
            lines.append(f"{f},{a},{p:.3g},{s}")
    lines.append("\nW/T/L of AN-AMO vs: " + "; ".join(f"{a}: {v[0]}/{v[1]}/{v[2]}" for a, v in wtl.items()))
    open(f"../results/{name}.csv", "w").write("\n".join(lines))
    print(name, "mean ranks:", dict(zip(algs, mr.round(2))), f"Friedman p={pval:.3g}")
    print("  W/T/L:", wtl)

table(main, "table_main")
table(abl, "table_ablation")

# convergence curves
sel = ["F1", "F5", "F8", "F9", "F10", "F12"]
fig, ax = plt.subplots(2, 3, figsize=(13, 7))
for a_, f in zip(ax.ravel(), sel):
    for a in main:
        c = res[(f, a)][1]; a_.plot(np.linspace(0, 100, len(c)), np.maximum(c - (BENCH[f][3]), 1e-300) if f != "F8" else c - BENCH[f][3] + 1e4, label=a)
    a_.set_title(f); a_.set_yscale("log"); a_.set_xlabel("% of FEs"); a_.set_ylabel("mean best error" if f != "F8" else "mean best + 1e4 (shifted)")
ax[0, 0].legend(); plt.tight_layout(); plt.savefig("../results/convergence.png", dpi=300)

fig, ax = plt.subplots(2, 3, figsize=(13, 7))
for a_, f in zip(ax.ravel(), sel):
    a_.boxplot([res[(f, a)][0] for a in main], tick_labels=main); a_.set_title(f)
    if f not in ("F8",): a_.set_yscale("symlog", linthresh=1e-12)
plt.tight_layout(); plt.savefig("../results/boxplot.png", dpi=300)

"""Statistics for the paper: means/stds, Wilcoxon rank-sum (+Holm), effect size (Vargha-Delaney A12), Friedman (+Holm post-hoc),
feasibility, run time, sensitivity, CEC-style suite; writes CSVs, figures and results/paper_data.json."""
import sys, os, pickle, json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.stats import ranksums, friedmanchisquare, norm
sys.path.insert(0, "../src")
from benchmarks import BENCH

res = pickle.load(open("../results/raw.pkl", "rb"))
res_rs = pickle.load(open("../results/raw_rs.pkl", "rb")) if os.path.exists("../results/raw_rs.pkl") else {}
funcs = list(BENCH)
group = {f: BENCH[f][5] for f in funcs}
MAIN = ["PSO", "DE", "GWO", "WOA", "AMO", "AN-AMO-S"]
ABL4 = ["AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"]
ABL_ALL = ["AMO", "AMO-fixed", "AMO-rand", "AMO-time", "AN-AMO", "AN-AMO-T", "AN-AMO-inv", "AN-AMO-S"]
REF = "AN-AMO-S"
TOL = dict(rtol=1e-6, atol=1e-8)
NOTOL = dict(rtol=0, atol=0)
GROUPS = (("F1-F13", [f for f in funcs if group[f] in ("UM", "MM")]), ("F14-F23", [f for f in funcs if group[f] == "FD"]),
          ("E1-E3", [f for f in funcs if group[f] == "ENG"]))
RS_ALGS = ["PSO", "DE", "GWO", "WOA", "AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"]


def tol_for(f, grp=None):
    g = grp or group.get(f, "UM")
    return TOL if g in ("FD", "ENG") else NOTOL


def rank_row(means, t):
    order = np.argsort(means)
    ranks = np.zeros(len(means)); i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and np.isclose(means[order[j + 1]], means[order[i]], **t):
            j += 1
        ranks[order[i:j + 1]] = (i + j) / 2 + 1; i = j + 1
    return ranks


def holm(p):
    p = np.asarray(p, float); m = len(p); o = np.argsort(p); adj = np.empty(m); run = 0.0
    for k, i in enumerate(o):
        run = max(run, (m - k) * p[i]); adj[i] = min(1.0, run)
    return adj


def a12(x, y):
    """Vargha-Delaney A12 for minimisation: P(x < y) + 0.5 P(x == y). 0.5 = no effect, > 0.5 favours x."""
    d = x[:, None] - y[None, :]
    return float(((d < 0).mean() + 0.5 * (d == 0).mean()))


def pair(R_, a, b, key, grp=None):
    """Return (raw p, A12, symbol-before-correction) of a vs b on problem key."""
    x, y = R_[(key, a)][0], R_[(key, b)][0]
    t = tol_for(key, grp)
    if np.array_equal(x, y) or (t["atol"] and np.allclose(x, y, **t)):
        return 1.0, 0.5
    return float(ranksums(x, y).pvalue), a12(x, y)


def compare_family(R_, ref, others, keys, grps=None):
    """For every opponent: raw and Holm-adjusted W/T/L lists and A12 values (Holm over the problems of one comparison)."""
    out = {}
    for o in others:
        ps, es = zip(*[pair(R_, ref, o, k, (grps or {}).get(k)) for k in keys])
        adj = holm(ps)
        sym = lambda p, e: "=" if p >= 0.05 else ("+" if e > 0.5 else "-")
        raw = [sym(p, e) for p, e in zip(ps, es)]; hol = [sym(p, e) for p, e in zip(adj, es)]
        out[o] = dict(raw={"w": [k for k, s in zip(keys, raw) if s == "+"], "t": [k for k, s in zip(keys, raw) if s == "="], "l": [k for k, s in zip(keys, raw) if s == "-"]},
                      holm={"w": [k for k, s in zip(keys, hol) if s == "+"], "t": [k for k, s in zip(keys, hol) if s == "="], "l": [k for k, s in zip(keys, hol) if s == "-"]},
                      a12_median=float(np.median(es)), p={k: float(p) for k, p in zip(keys, ps)}, p_holm={k: float(p) for k, p in zip(keys, adj)}, a12={k: e for k, e in zip(keys, es)})
    return out


def rank_matrix(R_, algs, keys, grps=None):
    return np.array([rank_row([R_[(k, a)][0].mean() for a in algs], tol_for(k, (grps or {}).get(k))) for k in keys])


def friedman_posthoc(Rm, algs, control):
    n, k = Rm.shape
    chi, p = friedmanchisquare(*[Rm[:, i] for i in range(k)])
    mr = Rm.mean(0); c = algs.index(control); se = np.sqrt(k * (k + 1) / (6 * n))
    others = [a for a in algs if a != control]
    z = [(mr[algs.index(a)] - mr[c]) / se for a in others]; pr = [2 * (1 - norm.cdf(abs(v))) for v in z]; ph = holm(pr)
    return dict(chi=float(chi), p=float(p), mean_rank=dict(zip(algs, mr.round(3).tolist())),
                posthoc={a: dict(z=float(zz), p=float(a_), p_holm=float(b_)) for a, zz, a_, b_ in zip(others, z, pr, ph)})


def fmt(x, key=None, std=False):
    if key is None or group[key] in ("UM", "MM"):
        return f"{x:.2e}"
    return f"{x:.1e}" if std else f"{x:.5g}"


data = {"main": MAIN, "abl4": ABL4, "ref": REF}
# ---------- classical + engineering problems ----------
rows = {}
for g, fs in GROUPS:
    rr = []
    for f in fs:
        m = [res[(f, a)][0].mean() for a in MAIN]
        best = [i for i, v in enumerate(m) if np.isclose(v, min(m), **tol_for(f))] if group[f] in ("FD", "ENG") else [int(np.argmin(m))]
        rr.append({"f": f, "cells": [f"{fmt(res[(f, a)][0].mean(), f)} ± {fmt(res[(f, a)][0].std(), f, True)}" for a in MAIN], "best": best})
    rows[g] = rr
data["rows"] = rows
Rm = rank_matrix(res, MAIN, funcs)
data["main_stats"] = friedman_posthoc(Rm, MAIN, REF)
data["main_cmp"] = compare_family(res, REF, [a for a in MAIN if a != REF], funcs)
data["group_rank"], data["group_wtl_vs_amo"] = {}, {}
for g, fs in GROUPS:
    Rg = rank_matrix(res, MAIN, fs)
    data["group_rank"][g] = dict(zip(MAIN, Rg.mean(0).round(2).tolist()))
    c = compare_family(res, REF, ["AMO"], fs)["AMO"]
    data["group_wtl_vs_amo"][g] = {"raw": [len(c["raw"][k]) for k in "wtl"], "holm": [len(c["holm"][k]) for k in "wtl"]}
Rm4 = rank_matrix(res, ABL4, funcs)
data["abl4_stats"] = friedman_posthoc(Rm4, ABL4, REF)
data["abl4_cmp_vs_ref"] = compare_family(res, REF, [a for a in ABL4 if a != REF], funcs)
RmA = rank_matrix(res, ABL_ALL, funcs)
data["abl_all_stats"] = friedman_posthoc(RmA, ABL_ALL, REF)
data["abl_all_cmp_vs_ref"] = compare_family(res, REF, [a for a in ABL_ALL if a != REF], funcs)
# feasibility rate of the final best (penalised) solution and best feasible objective
data["feas"] = {a: {e: float(np.mean(res[(e, a)][3]["feasible_final"])) for e in ("E1", "E2", "E3")} for a in MAIN + ["AMO-fixed", "AMO-rand"]}
# hypotheses H1 (convergence speed), H3 (stability): AN-AMO-S vs AMO
auc = lambda f, a: float(np.mean(np.log10(np.maximum(res[(f, a)][1] - BENCH[f][4], 1e-300))))
um = [f for f in funcs if group[f] == "UM"]
data["h1"] = {"faster": [f for f in um if auc(f, REF) < auc(f, "AMO") - 0.05], "slower": [f for f in um if auc(f, REF) > auc(f, "AMO") + 0.05]}
lo, hi, tie = [], [], []
for f in funcs:
    sa, sb = res[(f, REF)][0].std(), res[(f, "AMO")][0].std()
    (tie if (max(sa, sb) < 1e-10 or abs(sa - sb) <= 0.1 * max(sa, sb)) else (lo if sa < sb else hi)).append(f)
data["h3"] = {"lower": lo, "higher": hi, "similar": tie}
data["time"] = {a: float(np.mean([res[(f, a)][2] for f in funcs])) for a in ABL_ALL + MAIN if all((f, a) in res for f in funcs)}

# ---------- CEC-style rotated/shifted suite ----------
rs_keys = sorted({k for k, _ in res_rs}, key=lambda s: (int(s.split("-D")[1]), s))
rs_keys = [k for k in rs_keys if all((k, a) in res_rs for a in RS_ALGS)]
if rs_keys:
    dims = sorted({int(k.split("-D")[1]) for k in rs_keys})
    RR = rank_matrix(res_rs, RS_ALGS, rs_keys, {k: "MM" for k in rs_keys})
    rs = dict(keys=rs_keys, dims=dims, stats=friedman_posthoc(RR, RS_ALGS, REF),
              cmp=compare_family(res_rs, REF, [a for a in RS_ALGS if a != REF], rs_keys, {k: "MM" for k in rs_keys}), per_dim={}, rows={}, time={})
    for D in dims:
        ks = [k for k in rs_keys if k.endswith(f"-D{D}")]
        Rd = rank_matrix(res_rs, RS_ALGS, ks, {k: "MM" for k in ks})
        rs["per_dim"][D] = dict(zip(RS_ALGS, Rd.mean(0).round(2).tolist()))
        rs["rows"][D] = [{"f": k.split("-")[0], "cells": [f"{res_rs[(k, a)][0].mean():.2e} ± {res_rs[(k, a)][0].std():.1e}" for a in RS_ALGS],
                          "best": [int(np.argmin([res_rs[(k, a)][0].mean() for a in RS_ALGS]))]} for k in ks]
        rs["time"][D] = {a: float(np.mean([res_rs[(k, a)][2] for k in ks])) for a in RS_ALGS}
    data["rs"] = rs

# ---------- sensitivity (AN-AMO-S, one factor at a time) ----------
if os.path.exists("../results/sensitivity.pkl"):
    sens = pickle.load(open("../results/sensitivity.pkl", "rb"))
    keys, fs6 = list(sens["settings"]), sens["funcs"]
    M = np.array([[sens["res"][(f, k)].mean() for k in keys] for f in fs6])
    Rs = np.array([rank_row(M[i], NOTOL) for i in range(len(fs6))])
    chis, ps = friedmanchisquare(*[Rs[:, i] for i in range(len(keys))])
    data["sens"] = {"settings": keys, "funcs": fs6, "rank": Rs.mean(0).round(2).tolist(), "friedman": [float(chis), float(ps)]}

json.dump(data, open("../results/paper_data.json", "w"), indent=1)

# ---------- CSV ----------
with open("../results/table_main.csv", "w") as fh:
    fh.write("Problem," + ",".join(f"{a}_mean,{a}_std" for a in MAIN) + "\n")
    for f in funcs:
        fh.write(f + "," + ",".join(f"{res[(f, a)][0].mean():.6e},{res[(f, a)][0].std():.6e}" for a in MAIN) + "\n")
    st = data["main_stats"]
    fh.write("MeanRank," + ",".join(f"{st['mean_rank'][a]:.3f},-" for a in MAIN) + f"\nFriedman chi2={st['chi']:.3f} p={st['p']:.4g}\n\nHolm-adjusted Friedman post-hoc vs {REF}\n")
    for a, v in st["posthoc"].items():
        fh.write(f"{a},z={v['z']:.3f},p={v['p']:.4g},p_holm={v['p_holm']:.4g}\n")
    fh.write(f"\nWilcoxon rank-sum vs {REF}: problem,algo,p,p_holm,A12(ref better>0.5)\n")
    for a, c in data["main_cmp"].items():
        for f in funcs:
            fh.write(f"{f},{a},{c['p'][f]:.3g},{c['p_holm'][f]:.3g},{c['a12'][f]:.3f}\n")
with open("../results/runtime.csv", "w") as fh:
    fh.write("algorithm,mean_seconds_per_run_30000FEs\n" + "\n".join(f"{a},{t:.4f}" for a, t in data["time"].items()) + "\n")
print("main", data["main_stats"]["mean_rank"], "p=%.3g" % data["main_stats"]["p"])
print("abl4", data["abl4_stats"]["mean_rank"], "p=%.3g" % data["abl4_stats"]["p"])
print("REF vs AMO raw/holm", {k: len(v) for k, v in data["main_cmp"]["AMO"]["raw"].items()}, {k: len(v) for k, v in data["main_cmp"]["AMO"]["holm"].items()})
print("feas", data["feas"]["AN-AMO-S"], "H1", data["h1"], "H3", {k: len(v) for k, v in data["h3"].items()})
if "rs" in data: print("RS", len(rs_keys), "problems", data["rs"]["stats"]["mean_rank"])

# ---------- figures ----------
STY = {"PSO": ("tab:green", "--", "s"), "DE": ("tab:purple", "-.", "v"), "GWO": ("tab:orange", ":", "^"), "WOA": ("tab:brown", (0, (5, 1)), "D"),
       "AMO": ("tab:blue", "-", "o"), "AN-AMO-S": ("tab:red", "-", "*")}
sel = ["F1", "F5", "F8", "F9", "F10", "F12"]
fig, ax = plt.subplots(2, 3, figsize=(13, 7))
for a_, f in zip(ax.ravel(), sel):
    for a in MAIN:
        c = res[(f, a)][1]; x = np.linspace(0, 100, len(c)); y = c - BENCH[f][4] + (1e4 if f == "F8" else 0)
        col, ls, mk = STY[a]
        a_.plot(x, np.maximum(y, 1e-300), color=col, ls=ls, marker=mk, markevery=max(1, len(c) // 8), ms=4, lw=1.2, label=a)
    a_.set_title(f); a_.set_yscale("log"); a_.set_xlabel("% of function evaluations"); a_.set_ylabel("mean best error" if f != "F8" else "mean best error + 1e4")
ax[0, 0].legend(fontsize=8); plt.tight_layout(); plt.savefig("../results/convergence.png", dpi=300); plt.close()
fig, ax = plt.subplots(2, 3, figsize=(13, 7))
for a_, f in zip(ax.ravel(), sel):
    a_.boxplot([res[(f, a)][0] for a in MAIN], tick_labels=MAIN); a_.set_title(f); a_.tick_params(axis="x", labelsize=8)
    if f != "F8": a_.set_yscale("symlog", linthresh=1e-12)
plt.tight_layout(); plt.savefig("../results/boxplot.png", dpi=300); plt.close()
if rs_keys:
    show = [k for k in rs_keys if k.endswith("-D30")][:6]
    fig, ax = plt.subplots(2, 3, figsize=(13, 7))
    for a_, k in zip(ax.ravel(), show):
        for a in RS_ALGS:
            c = res_rs[(k, a)][1]; col, ls, mk = STY.get(a, ("gray", "-", "x"))
            a_.plot(np.linspace(0, 100, len(c)), np.maximum(c, 1e-300), color=col, ls=ls, marker=mk, markevery=25, ms=4, lw=1.1, label=a)
        a_.set_title(k); a_.set_yscale("log"); a_.set_xlabel("% of function evaluations"); a_.set_ylabel("mean best error")
    ax[0, 0].legend(fontsize=7); plt.tight_layout(); plt.savefig("../results/convergence_rs.png", dpi=300); plt.close()

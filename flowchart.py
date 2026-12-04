"""Flowchart of AN-AMO-S (figure for the paper)."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Polygon

fig, ax = plt.subplots(figsize=(6.6, 9.6)); ax.set_xlim(0, 10); ax.set_ylim(0, 16); ax.axis("off")
def box(y, text, w=8.6, h=1.15, fc="#E7E6E6"):
    ax.add_patch(FancyBboxPatch((5 - w/2, y - h/2), w, h, boxstyle="round,pad=0.05", fc=fc, ec="black", lw=1))
    ax.text(5, y, text, ha="center", va="center", fontsize=7.6)
def arrow(y1, y2): ax.annotate("", xy=(5, y2 + 0.6), xytext=(5, y1 - 0.6), arrowprops=dict(arrowstyle="->", lw=1))
ys = [15.0, 13.3, 11.6, 9.9, 8.2, 6.5]
box(ys[0], "Start: initialise X (N individuals), evaluate; r_i = r0, s_i = 0 for all i; stag = 0", fc="#D9E2F3")
box(ys[1], "Migration: individual i picks a random ring neighbour within radius r_i;\nx_i' = clip_bounds( x_i + clip(δ_i, −r_i, r_i) (x_nb − x_i) ),  δ_i ~ N(0,1)")
box(ys[2], "Greedy selection: success if f(x_i') < f(x_i)  (x_i' then replaces x_i)")
box(ys[3], "Radius update (AN-AMO-S):\nsuccess: s_i ← s_i + 1; if s_i ≥ θ then r_i ← max(1, r_i − 1), s_i ← 0\nfailure: s_i ← 0, r_i ← min(r_max, r_i + 1)", fc="#FBE5D6", h=1.4)
box(ys[4], "Population updating: rank, P_i = (N − rank_i + 1)/N;\nregenerate coordinates w.p. 1 − P_i (Eq. 3), greedy selection")
box(ys[5], "Stagnation safeguard: if the best solution did not improve for\n`patience` iterations → r_i ← r_max, s_i ← 0 for all i", fc="#FBE5D6")
for a, b in zip(ys[:-1], ys[1:]): arrow(a, b)
yd = 4.2
ax.add_patch(Polygon([[5, yd + 0.95], [8.2, yd], [5, yd - 0.95], [1.8, yd]], fc="white", ec="black", lw=1))
ax.text(5, yd, "FEs left?", ha="center", va="center", fontsize=9)
ax.annotate("", xy=(5, yd + 0.95), xytext=(5, ys[5] - 0.6), arrowprops=dict(arrowstyle="->", lw=1))
ax.plot([8.2, 9.7, 9.7, 9.3], [yd, yd, ys[1], ys[1]], color="black", lw=1)
ax.annotate("", xy=(9.3, ys[1]), xytext=(9.7, ys[1]), arrowprops=dict(arrowstyle="->", lw=1))
ax.text(8.5, yd + 0.2, "yes", fontsize=8)
box(1.8, "Return the best individual", fc="#D9E2F3", h=0.9)
ax.annotate("", xy=(5, 2.25), xytext=(5, yd - 0.95), arrowprops=dict(arrowstyle="->", lw=1))
ax.text(5.15, 2.9, "no", fontsize=8)
plt.savefig("../results/flowchart.png", dpi=300, bbox_inches="tight")

// ---------- data shortcuts ----------
const ST = D.main_stats, MR = ST.mean_rank, CMP = D.main_cmp, AMOc = CMP["AMO"];
const cnt = (o, k) => [o[k].w.length, o[k].t.length, o[k].l.length];
const wtl3 = (a) => a.join("/");
const fx = (x, d = 2) => x.toFixed(d);
const A4 = D.abl4_stats, A8 = D.abl_all_stats, RS = D.rs || null, SENS = D.sens || null, FEAS = D.feas, TM = D.time;
const rawA = cnt(AMOc, "raw"), holmA = cnt(AMOc, "holm");
const better = (a, b) => (a < b ? "better" : a > b ? "worse" : "equal");

const resTable = (rows, algs, widths, size) => table(widths, [["Problem"].concat(algs)].concat(rows.map((r) => [r.f].concat(r.cells.map((c, i) => ({ t: c, b: r.best.includes(i) }))))), { size });
const w7 = [600, 1404, 1404, 1404, 1404, 1404, 1406];
const MAINN = D.main;
const T13 = resTable(D.rows["F1-F13"], MAINN, w7, 13);
const T23 = resTable(D.rows["F14-F23"], MAINN, w7, 13);
const TE = resTable(D.rows["E1-E3"], MAINN, w7, 14);

const TL = table([560, 2600, 760, 1250, 3856], [
  ["Ref.", "Authors", "Year", "Category", "Main idea / topic (from the review file)"],
  [ci("Li2014"), "Li, Zhang, Yin", "2013", "Original", "Introduces AMO"],
  [ci("Cao2013"), "Cao, Li, Wang", "2013", "Variant", "Opposition-based learning against premature convergence"],
  [ci("Ma2015"), "Ma, Luo, Zhou, Chen, Li", "2015", "Variant", "Improved AMO for clustering analysis"],
  [ci("Luo2016"), "Luo, Ma, Zhou", "2016", "Variant", "New migration process for global numerical optimization"],
  [ci("Hou2016"), "Hou, Gao, Chen", "2016", "Variant", "Information-entropy-based AMO for data clustering"],
  [ci("LevyAMO2016"), "(to complete)", "2016", "Variant", "Lévy-flight strategy combined with AMO"],
  [ci("Gulcu2022"), "Gülcü", "2021/22", "Variant", "Improved AMO (IAMO) to train feed-forward neural networks"],
  [ci("Ulker2016"), "Ülker, Ülker", "2016", "Application", "Antenna array design"],
  [ci("Ulker2018"), "Ülker", "2018", "Application", "Elitist AMO (ELAMO) for the travelling salesman problem; neighbourhood topology rebuilt around leaders"],
  [ci("Son2018"), "Son et al.", "2018", "Application", "ARM-AMO: association rule mining"],
  [ci("Dash2022"), "Dash, Subhashini, Chinta", "2022", "Application", "Boundary-assigned AMO for optimal power flow"],
  [ci("Rai2024"), "Rai, Kushwah", "n/a", "Review", "Survey specifically on AMO"],
  [ci("Dragoi2021"), "Dragoi, Dafinescu", "2021", "Review", "Metaheuristics inspired from the animal kingdom"],
  [ci("Rajwar2023"), "Rajwar, Deep, Das", "2023", "Review", "Exhaustive review of metaheuristics: taxonomy, applications, challenges"],
  [ci("Liu2022"), "Liu et al.", "2022", "Review", "Three decades of swarm optimisation: survey and taxonomy"],
], { size: 16, left: true });

const TN = table([1700, 7326], [
  ["Symbol", "Meaning"],
  ["N, D", "Population size and problem dimension"],
  ["x_i, x_ij", "Position of individual i; its j-th coordinate"],
  ["f(·)", "Objective function (minimised); LB, UB are the bounds"],
  ["nb(i)", "Index of the ring neighbour chosen by individual i (offset in [−r_i, r_i], self included)"],
  ["δ_i", "Scalar Gaussian step of individual i, N(0, 1)"],
  ["r_i, r_0, r_max", "Neighbourhood radius of individual i, its initial value and its upper bound"],
  ["s_i, θ", "Success counter of individual i and the threshold that allows the radius to shrink"],
  ["patience", "Number of iterations without improvement of the best solution before all radii are reset"],
  ["rank_i, P_i", "Fitness rank of i (1 = best) and probability of keeping a coordinate"],
  ["r1, r2, x_best", "Random individuals (different from i and from each other) and the best individual"],
  ["FEs, MaxFEs", "Function evaluations used and the total budget"],
], { size: 18, left: true });

const TP = table([2000, 2500, 1700, 2826], [
  ["Group", "Problems", "Dimension D", "Budget (MaxFEs)"],
  ["Classical unimodal / multimodal", "F1–F7 / F8–F13", "30", "30,000"],
  ["Fixed-dimension multimodal", "F14–F23", "2 to 6", "30,000"],
  ["Engineering (constrained)", "E1 spring, E2 pressure vessel, E3 welded beam", "3, 4, 4", "30,000"],
  ["CEC-style shifted/rotated (own data)", "RS1 Bent Cigar, RS3 Rosenbrock, RS4 Rastrigin, RS6 Griewank, RS8 Schwefel (D = 50: RS1, RS4, RS8 only)", "10, 30, 50", "10,000 × D"],
], { size: 16, left: true });

const TA = table([1500, 7526], [
  ["Algorithm", "Parameters (all: N = 30, 30 independent runs, seeds 1000–1029)"],
  ["PSO", "w decreases linearly 0.9 → 0.4, c1 = c2 = 2, velocity limited to 20% of the range"],
  ["DE", "DE/rand/1/bin, F = 0.5, CR = 0.9"],
  ["GWO / WOA", "a decreases linearly 2 → 0; WOA spiral constant b = 1"],
  ["AMO", "ring radius r = 2 (5 candidate neighbours), P_i = (N − rank_i + 1)/N"],
  ["AMO-fixed", "AMO with a fixed radius r = 4 (control for the radius size)"],
  ["AMO-rand", "AMO with the radius of every individual drawn uniformly from {1, …, 7} at every iteration (control for random radii)"],
  ["AN-AMO-S", "r_0 = 2, r_max = 7 (= ⌊N/4⌋), θ = 2, patience = 25 iterations (not tuned; sensitivity in Section 5.9)"],
], { size: 17, left: true });

const TB = table([3700, 1331, 1331, 1332, 1332], [
  ["AMO implementation choice", "Sphere", "Rastrigin", "Ackley", "Griewank"],
  [{ t: "Step-2 baseline code (random neighbour, vector δ, per-individual update)", b: true }, "3.83e+01", "3.12e+02", "2.00e+01", "1.32e+02"],
  ["Same, vectorised re-implementation", "4.30e+01", "2.90e+02", "2.00e+01", "1.49e+02"],
  ["random neighbour, vector δ, per-coordinate update", "4.57e+00", "1.24e+02", "1.99e+01", "1.67e+01"],
  ["random neighbour, scalar δ, per-individual update", "3.16e−05", "3.00e+01", "4.02e+00", "4.95e−02"],
  [{ t: "random neighbour, scalar δ, per-coordinate update (used here)", b: true }, "1.34e−16", "2.02e+01", "1.69e−07", "7.40e−03"],
  ["neighbour mean, scalar δ, per-coordinate update", "2.30e−14", "6.12e+01", "2.65e+00", "3.81e−02"],
], { size: 16 });

// overall statistics table
const sumRows = MAINN.map((a) => {
  const g = D.group_rank;
  if (a === "AN-AMO-S") return [{ t: "AN-AMO-S", b: true }, fx(g["F1-F13"][a]), fx(g["F14-F23"][a]), fx(g["E1-E3"][a]), { t: fx(MR[a]), b: true }, "–", "–", "–", "–"];
  const c = CMP[a], r = cnt(c, "raw"), h = cnt(c, "holm"), ph = ST.posthoc[a].p_holm;
  return [a, fx(g["F1-F13"][a]), fx(g["F14-F23"][a]), fx(g["E1-E3"][a]), fx(MR[a]), wtl3(r), wtl3(h), fx(c.a12_median, 2), ph < 0.001 ? "< 0.001" : fx(ph, 3)];
});
const TR = table([1300, 850, 900, 800, 800, 1100, 1100, 1000, 1176], [["Algorithm", "F1–F13", "F14–F23", "E1–E3", "All 26", "W/T/L raw", "W/T/L Holm", "A12 (median)", "p-Holm (post-hoc)"]].concat(sumRows), { size: 15 });

const hyp = D.h1, h3 = D.h3;
const TH = table([1500, 3000, 4526], [
  ["Hypothesis", "Measure", "Result for AN-AMO-S vs. AMO"],
  ["H1 convergence speed", "Area under the mean convergence curve (log10 error), F1–F7, margin 0.05", `faster on ${list(hyp.faster)}; slower on ${list(hyp.slower)}; equal on the other ${7 - hyp.faster.length - hyp.slower.length} unimodal functions`],
  ["H2 accuracy", "Wilcoxon rank-sum on 30 final values; raw and Holm-corrected", `raw: better on ${rawA[0]}, equal on ${rawA[1]}, worse on ${rawA[2]}; Holm: better on ${holmA[0]}, equal on ${holmA[1]}, worse on ${holmA[2]} (26 problems)`],
  ["H3 stability", "Standard deviation of 30 final values (10% margin)", `lower on ${h3.lower.length}, higher on ${h3.higher.length}, similar on ${h3.similar.length} problems`],
], { size: 16, left: true });

// ablation (4 versions + all 8)
const A4c = D.abl4_cmp_vs_ref;
const ruleOf = { "AMO": "fixed r = 2", "AMO-fixed": "fixed r = 4", "AMO-rand": "r_i ~ U{1..7} at every iteration", "AN-AMO-S": "success counter + threshold θ + stagnation reset" };
const TV4 = table([1500, 2900, 1050, 1250, 1250, 1076], [["Version", "Radius rule", "Mean rank (4)", "AN-AMO-S vs. it (raw W/T/L)", "(Holm W/T/L)", "Time per run (s)"]]
  .concat(D.abl4.map((a) => [a, ruleOf[a], fx(A4.mean_rank[a]), a === "AN-AMO-S" ? "–" : wtl3(cnt(A4c[a], "raw")), a === "AN-AMO-S" ? "–" : wtl3(cnt(A4c[a], "holm")), TM[a].toFixed(3)])), { size: 15 });
const ruleAll = { "AMO-time": "r(t) = round(r_max (1 − FEs/MaxFEs)²)", "AN-AMO": "success → r − 1, failure → r + 1", "AN-AMO-T": "AN-AMO capped by r(t)", "AN-AMO-inv": "success → r + 1, failure → r − 1" };
const TV8 = table([1700, 3400, 1300, 1300, 1326], [["Version", "Radius rule", "Mean rank (8)", "AN-AMO-S vs. it (raw W/T/L)", "(Holm W/T/L)"]]
  .concat(Object.keys(A8.mean_rank).map((a) => [a, ruleOf[a] || ruleAll[a] || "", fx(A8.mean_rank[a]), a === "AN-AMO-S" ? "–" : wtl3(cnt(D.abl_all_cmp_vs_ref[a], "raw")), a === "AN-AMO-S" ? "–" : wtl3(cnt(D.abl_all_cmp_vs_ref[a], "holm"))])), { size: 15 });

const feasAlgs = ["PSO", "DE", "GWO", "WOA", "AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"];
const TF = table([2200, 2200, 2200, 2426], [["Algorithm", "E1 spring", "E2 pressure vessel", "E3 welded beam"]]
  .concat(feasAlgs.map((a) => [a, ...["E1", "E2", "E3"].map((e) => (FEAS[a][e] * 100).toFixed(0) + " %")])), { size: 16 });

const timeAlgs = ["PSO", "DE", "GWO", "WOA", "AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"];
const TTm = table(RS ? [1700, 1850, 1825, 1825, 1826] : [3000, 6026],
  RS ? [["Algorithm", "Classical (30,000 FEs)", "RS, D = 10", "RS, D = 30", "RS, D = 50"]].concat(timeAlgs.map((a) => [a, TM[a].toFixed(3), ...[10, 30, 50].map((d) => (RS.time[d] ? RS.time[d][a].toFixed(2) : "–"))]))
     : [["Algorithm", "Classical (30,000 FEs)"]].concat(timeAlgs.map((a) => [a, TM[a].toFixed(3)])), { size: 16 });

const rsTable = (d) => table([600, 1053, 1053, 1053, 1053, 1053, 1053, 1053, 1053], [["Fn"].concat(RS ? D.rs.rows[d] && ["PSO", "DE", "GWO", "WOA", "AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"] : [])]
  .concat((RS.rows[d] || []).map((r) => [r.f].concat(r.cells.map((c, i) => ({ t: c, b: r.best.includes(i) }))))), { size: 11 });
const RSA = ["PSO", "DE", "GWO", "WOA", "AMO", "AMO-fixed", "AMO-rand", "AN-AMO-S"];
const TRS = RS ? table([1500, 900, 900, 900, 1100, 1200, 1200, 1226], [["Algorithm", ...RS.dims.map((d) => `D = ${d}`), "All", "W/T/L raw", "W/T/L Holm", "p-Holm"]]
  .concat(RSA.map((a) => a === "AN-AMO-S" ? [{ t: a, b: true }, ...RS.dims.map((d) => fx(RS.per_dim[d][a])), fx(RS.stats.mean_rank[a]), "–", "–", "–"]
    : [a, ...RS.dims.map((d) => fx(RS.per_dim[d][a])), fx(RS.stats.mean_rank[a]), wtl3(cnt(RS.cmp[a], "raw")), wtl3(cnt(RS.cmp[a], "holm")), RS.stats.posthoc[a].p_holm < 0.001 ? "< 0.001" : fx(RS.stats.posthoc[a].p_holm, 3)])), { size: 15 }) : null;
const TS = SENS ? table([3000, 2000, 2000, 2026], [["Setting (others at default)", "Mean rank", "Setting", "Mean rank"]].concat(
  Array.from({ length: Math.ceil(SENS.settings.length / 2) }, (_, i) => { const j = i + Math.ceil(SENS.settings.length / 2); return [SENS.settings[i], fx(SENS.rank[i]), SENS.settings[j] || "", SENS.rank[j] !== undefined ? fx(SENS.rank[j]) : ""]; })), { size: 16 }) : null;

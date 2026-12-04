// ---------- content ----------
const c = [];
const TITLE = "Success-Based Adaptive Neighbourhood Control in Animal Migration Optimization: An Empirical Analysis with Sensitivity Study and Limitations";
c.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, children: [new TextRun(TITLE)] }));
c.push(P("Mehdi Keshavarz", { align: AlignmentType.CENTER, bold: true, after: 40 }));
c.push(P("Course project, Artificial Intelligence (Metaheuristic Algorithms)", { align: AlignmentType.CENTER, italics: true, after: 240 }));

const rsSentence = RS ? ` On a CEC-style shifted and rotated suite (${RS.keys.length} problems, D = 10, 30, 50, MaxFEs = 10,000·D) its mean rank is ${fx(RS.stats.mean_rank["AN-AMO-S"])} against ${fx(RS.stats.mean_rank["AMO"])} for AMO.` : "";
c.push(H1("Abstract"));
c.push(P(`Animal Migration Optimization (AMO) lets every individual move towards a random neighbour on a ring whose size is fixed. This paper studies whether a per-individual, success-based neighbourhood radius improves AMO. We propose AN-AMO-S, in which the radius shrinks only after repeated successes (counter threshold θ), grows after a failure, and is reset to its maximum when the search stagnates. AN-AMO-S is compared with PSO, DE, GWO, WOA, AMO and two controlled AMO variants (fixed and random radius) on 26 classical and engineering problems and on a CEC-style rotated suite, using equal budgets, 30 independent runs, Wilcoxon tests with Holm correction, Vargha–Delaney effect sizes and Friedman tests. Against AMO, AN-AMO-S is better on ${rawA[0]}, equivalent on ${rawA[1]} and worse on ${rawA[2]} of the 26 problems before correction (${holmA[0]}/${holmA[1]}/${holmA[2]} after Holm correction), while its mean rank (${fx(MR["AN-AMO-S"])}) is slightly worse than that of AMO (${fx(MR["AMO"])}).${rsSentence} No uniform improvement was observed: adaptive radius control helps on a subset of problems and is statistically indistinguishable elsewhere. We also report a feasibility analysis for three engineering problems, parameter sensitivity, complexity and run time, and an implementation finding on the migration step.`));
c.push(P([R("Keywords: ", { bold: true }), R("metaheuristics; animal migration optimization; adaptive neighbourhood; Holm correction; engineering design optimization; negative result")], { align: AlignmentType.LEFT }));

c.push(H1("1. Introduction"));
c.push(P(`Population-based metaheuristics are widely used for continuous global optimization, and their performance depends on the balance between exploration and exploitation ${ci("Crepinsek2013")}. The No Free Lunch theorems state that no algorithm is best on all problems ${ci("Wolpert1997")}, so any claim about a new variant must be tied to the class of problems on which it helps. Many newly proposed methods also differ from existing ones mainly in their metaphor ${ci("Sorensen2015")}; a useful contribution needs a clear, testable mechanism and a fair experimental comparison.`));
c.push(P(`AMO ${ci("Li2014")} simulates the migration of animal groups with two processes: a migration process, in which each individual moves relative to a neighbour on a ring topology, and a population-updating process, in which individuals are partially replaced by a differential-evolution-like rule. Published AMO variants add opposition-based learning ${ci("Cao2013")}, Lévy flights ${ci("LevyAMO2016")}, a different migration process ${ci("Luo2016")}, a leader-based neighbourhood for the travelling salesman problem ${ci("Ulker2018")} or task-specific changes ${ci("Ma2015", "Hou2016", "Gulcu2022")}. In the variants we reviewed, the neighbourhood size of the migration step is fixed, so every individual chooses its partner from the same number of candidates throughout the search.`));
c.push(P("We hypothesise that letting each individual adapt the size of its own neighbourhood to its recent success improves AMO. We state three testable hypotheses: (H1) the adaptive radius speeds up convergence on unimodal functions; (H2) it improves the final accuracy; (H3) it makes the results more stable across independent runs. A first, simple version of the rule (AN-AMO) was found to be fragile, so we added a success counter with a threshold and a stagnation safeguard (AN-AMO-S)."));
c.push(P("The contributions of this study are:", { after: 60 }));
c.push(bullet("AN-AMO-S, a per-individual success-based radius controller for AMO with an explicit success definition, a shrink threshold and a stagnation reset, together with full pseudo-code;"));
c.push(bullet("a controlled comparison with PSO, DE, GWO, WOA, AMO and two radius controls (fixed, random) on 26 classical and engineering problems and a CEC-style rotated suite in D = 10, 30, 50, with Wilcoxon tests and Holm correction, effect sizes, Friedman post-hoc tests, a feasibility analysis, parameter sensitivity and run-time analysis;"));
c.push(bullet("an implementation finding about the migration step of AMO in 30 dimensions (Section 4.6);"));
c.push(bullet("an honest report of the outcome: no uniform improvement, with the problems on which the adaptation helps and the limits of the study."));
c.push(P("The rest of the paper is organised as follows. Section 2 reviews related work, Section 3 describes AMO and the proposed method, Section 4 the experimental setup, Section 5 the results and discussion, and Section 6 concludes."));

c.push(H1("2. Related Work"));
c.push(P(`Classical and nature-inspired methods such as PSO ${ci("Kennedy1995")}, DE ${ci("Storn1997", "Das2011")}, GWO ${ci("Mirjalili2014")} and WOA ${ci("Mirjalili2016")} are standard baselines, and newer methods such as HHO ${ci("Heidari2019")} and SMA ${ci("Li2020")} have been proposed since. AMO was introduced by Li et al. ${ci("Li2014")}. Table 1 lists the 15 papers reviewed for this study: the original paper, six variants, four applications and four reviews.`));
c.push(P(`AMO variants. Opposition-based learning was added to reduce premature convergence ${ci("Cao2013")}; clustering-oriented versions include an improved AMO for clustering analysis ${ci("Ma2015")} and an information-entropy-based version for data clustering ${ci("Hou2016")}; a different migration process was proposed for global numerical optimization ${ci("Luo2016")}; a Lévy-flight strategy was combined with AMO ${ci("LevyAMO2016")}; and an improved AMO (IAMO) with Lévy flight was used to train feed-forward neural networks ${ci("Gulcu2022")}.`));
c.push(P(`Applications. AMO and its variants have been applied to antenna array design ${ci("Ulker2016")}, the travelling salesman problem with an elitist version that rebuilds the neighbourhood topology around the best individuals ${ci("Ulker2018")}, association rule mining ${ci("Son2018")} and optimal power flow with a boundary-assigned version ${ci("Dash2022")}.`));
c.push(P(`Adaptive control in metaheuristics. Parameter control in evolutionary algorithms is commonly divided into deterministic, adaptive and self-adaptive schemes ${ci("Eiben1999")}. Adaptive and self-adaptive parameters are well established in DE ${ci("Brest2006", "Qin2009")}, and success-history-based adaptation is used in SHADE ${ci("Tanabe2013")}. In PSO, the population topology is known to influence performance ${ci("Kennedy2002")}. Adapting a parameter from the outcome of recent trials therefore has precedents; what is studied here is its application to the neighbourhood radius of AMO's migration step, with a success counter and a stagnation reset.`));
c.push(P(`Reviews. One survey is devoted to AMO ${ci("Rai2024")}; the others place AMO in broader taxonomies of animal-inspired metaheuristics ${ci("Dragoi2021")}, metaheuristics in general ${ci("Rajwar2023")} and swarm optimisation ${ci("Liu2022")}.`));
c.push(P("Research gap. Judging by the titles and summaries of the 15 papers (we did not check each full text for this point), none of them studies a per-individual adaptive neighbourhood radius in the migration phase of AMO, and none evaluates AMO against the full set of baselines, correction for multiple comparisons and effect sizes used here."));
c.push(tcap("Table 1. The 15 papers reviewed. [AUTHOR TO ADD from the full texts: advantage and limitation of each paper.]"));
c.push(TL);

c.push(H1("3. Proposed Method"));
c.push(H2("3.1 Notation"));
c.push(tcap("Table 2. Notation."));
c.push(TN);
c.push(H2("3.2 Animal Migration Optimization (baseline)"));
c.push(P("In the migration process, each individual i selects one neighbour x_nb(i) at random from the 2r + 1 positions of its ring neighbourhood (itself included; the original setting is r = 2, i.e. five candidates) and moves"));
c.push(eqt("xᵢ′ = xᵢ + δᵢ (x_nb(i) − xᵢ),   δᵢ ~ N(0, 1)", 1));
c.push(P("where δ_i is one scalar per individual. The new position is clipped to [LB, UB], and x_i′ replaces x_i only if f(x_i′) < f(x_i) (greedy selection). In the population-updating process the individuals are ranked and the probability of keeping a coordinate is"));
c.push(eqt("Pᵢ = (N − rankᵢ + 1) / N", 2));
c.push(P("so the best individual has P = 1 and the worst P = 1/N. For each coordinate j, if a uniform random number exceeds P_i the coordinate is regenerated by"));
c.push(eqt("xᵢⱼ′ = x_r1,j + rand·(x_best,j − xᵢⱼ) + rand·(x_r2,j − xᵢⱼ)", 3));
c.push(P("where i, r1 and r2 are pairwise different, and greedy selection is applied again. Algorithm 1 summarises AMO."));
c.push(code("Algorithm 1: AMO"));
["1  Initialise X (N individuals) uniformly in [LB, UB]; evaluate; r ← 2",
 "2  while FEs < MaxFEs do",
 "3      for each i: choose nb(i) uniformly from the ring offsets [−r, r]; draw δ_i ~ N(0,1)",
 "4          x_i′ ← clip_bounds(x_i + δ_i (x_nb(i) − x_i)); evaluate; accept if f(x_i′) < f(x_i)      (Eq. 1)",
 "5      rank the population; compute P_i                                                              (Eq. 2)",
 "6      for each i: regenerate each coordinate with probability 1 − P_i                               (Eq. 3)",
 "7          evaluate the changed individuals; accept if better",
 "8  return the best individual"].forEach((l) => c.push(code(l)));
c.push(H2("3.3 AN-AMO-S: success-based adaptive neighbourhood"));
c.push(P("AN-AMO-S changes only the migration step. Every individual has an integer radius r_i ∈ [1, r_max], initialised to r_0, and a success counter s_i initialised to 0; a global counter stag counts the iterations without improvement of the best solution. The neighbour nb(i) is drawn from the 2r_i + 1 ring positions around i, and the Gaussian step is bounded by the radius:"));
c.push(eqt("xᵢ′ = clip_bounds( xᵢ + clip(δᵢ, −rᵢ, rᵢ)·(x_nb(i) − xᵢ) ),   δᵢ ~ N(0, 1)", 4));
c.push(P("Success is defined explicitly: individual i succeeds in an iteration if the clipped candidate x_i′ is strictly better than the current position, f(x_i′) < f(x_i), in which case it is accepted. The counter and the radius are then updated by"));
c.push(eqt("success: sᵢ ← sᵢ + 1;  if sᵢ ≥ θ then rᵢ ← max(1, rᵢ − 1) and sᵢ ← 0", 5));
c.push(eqt("failure: sᵢ ← 0 and rᵢ ← min(r_max, rᵢ + 1)", 6));
c.push(P("so the radius can shrink only after θ consecutive successes, and grows after every failure. Finally, a stagnation safeguard resets the controller when the search is stuck:"));
c.push(eqt("if stag ≥ patience:  rᵢ ← r_max and sᵢ ← 0 for all i,  stag ← 0", 7));
c.push(P("The population-updating process (Eqs. 2–3) is unchanged. The default parameters are r_0 = 2, r_max = 7 (= ⌊N/4⌋), θ = 2 and patience = 25 iterations; they were fixed before the experiments and not tuned (Section 5.9 studies their effect). Algorithm 2 gives the complete pseudo-code and Figure 1 the flowchart."));
c.push(code("Algorithm 2: AN-AMO-S"));
["1  Initialise X uniformly in [LB, UB]; evaluate; r_i ← r_0, s_i ← 0 for all i; stag ← 0",
 "2  while FEs < MaxFEs do",
 "3      for each i:  choose nb(i) among ring offsets [−r_i, r_i];  δ_i ~ N(0,1);  δ_i ← clip(δ_i, −r_i, r_i)",
 "4          x_i′ ← clip_bounds(x_i + δ_i (x_nb(i) − x_i));  evaluate",
 "5          if f(x_i′) < f(x_i):  x_i ← x_i′;  s_i ← s_i + 1;  if s_i ≥ θ then r_i ← max(1, r_i − 1), s_i ← 0",
 "6          else:  s_i ← 0;  r_i ← min(r_max, r_i + 1)",
 "7      rank the population; compute P_i;  regenerate coordinates (Eq. 3) with greedy selection",
 "8      if the best fitness improved:  stag ← 0  else  stag ← stag + 1",
 "9      if stag ≥ patience:  r_i ← r_max, s_i ← 0 for all i;  stag ← 0",
 "10 return the best individual"].forEach((l) => c.push(code(l)));
c.push(img("../results/flowchart.png", 300, 436));
c.push(caption("Figure 1. Flowchart of AN-AMO-S."));
c.push(H2("3.4 Control and ablation versions"));
c.push(P("To separate the effect of the neighbourhood size from the effect of adapting it, three controls are used: AMO-fixed (r = 4, the middle of the range [1, 7]), AMO-rand (r_i drawn uniformly from {1, …, 7} at every iteration) and the original AMO (r = 2). Four earlier radius rules were also kept as an extended ablation: AN-AMO (Eq. 5–6 with θ = 1 and without clipping or reset), AN-AMO-inv (its inverse), AMO-time, with the deterministic schedule"));
c.push(eqt("r(t) = round( r_max · (1 − FEs / MaxFEs)² )", 8));
c.push(P("and AN-AMO-T (AN-AMO capped by r(t))."));
c.push(H2("3.5 Complexity"));
c.push(P("Let T be the number of iterations, N the population size, D the dimension and C_f the cost of one function evaluation. One iteration of AMO costs O(N·D) for the migration and updating steps, O(N log N) for the ranking and about 2N function evaluations, so the total time is O(T·(N·D + N log N + N·C_f)). AN-AMO-S adds, per iteration, one clipping of N scalars, an O(N) update of the arrays r_i and s_i, and one O(1) comparison for the stagnation counter; the asymptotic time complexity is therefore unchanged. The memory cost is O(N·D) for the population plus two integer arrays of length N (r_i and s_i) and a few scalars, i.e. O(N·D + N). The measured run time is reported in Section 5.10."));

c.push(H1("4. Experimental Setup"));
c.push(H2("4.1 Problems"));
c.push(P(`Table 3 summarises the problems. F1–F13 are the scalable functions of Yao et al. ${ci("Yao1999")} in 30 dimensions (F1–F7 unimodal, F8–F13 multimodal), F14–F23 are the fixed-dimension multimodal functions of the same suite, and E1–E3 are three constrained engineering design problems: tension/compression spring, pressure vessel and welded beam ${ci("Sandgren1990", "Coello2002")}. Our implementations of F14–F23 and E1–E3 were checked against the known optimum values (experiments/verify_benchmarks.py). For the pressure vessel the thicknesses are continuous, so the best known value is about 5885 (not the 6059.7 obtained with discrete thicknesses).`));
c.push(P("CEC-style suite. Because the official CEC2014/2017/2020/2022 shift vectors and rotation matrices are distributed as data files that could not be obtained in the environment where this study was prepared, we built our own shifted and rotated suite (RS) following the CEC2017 definitions of five simple functions (Bent Cigar, Rosenbrock, Rastrigin, Griewank, Schwefel), with random shift vectors and orthogonal rotation matrices fixed by a seed, search range [−100, 100]^D and optimum value 0. It is evaluated in D = 10 and 30 on all five functions and in D = 50 on three of them (Bent Cigar, Rastrigin, Schwefel; the D = 50 runs were reduced to limit computing time), with MaxFEs = 10,000·D. These are NOT the official CEC functions and are not comparable with published CEC results; a script for running the official suites through the opfunu package (experiments/run_cec_opfunu.py) is provided but was not executed here. This is the main limitation of the experimental design (Section 6)."));
c.push(tcap("Table 3. Problem sets and budgets."));
c.push(TP);
c.push(H2("4.2 Constraint handling and feasibility"));
c.push(P("Constraints g_k(x) ≤ 0 are handled with a static quadratic penalty,"));
c.push(eqt("f′(x) = f(x) + ρ Σₖ max(0, gₖ(x))²,   ρ = 10⁸", 9));
c.push(P("and, for E1–E3, we report the best feasible objective value found (feasible means a maximum constraint violation of at most 10⁻⁴) and the feasibility rate, defined as the fraction of the 30 runs whose best penalised solution is feasible."));
c.push(H2("4.3 Compared algorithms and parameters"));
c.push(P("AN-AMO-S is compared with the original AMO, two radius controls and four well-known algorithms: PSO, DE, GWO and WOA (own implementations from the literature, parameters in Table 4). No recent (2020–2022) method is included, which is a limitation."));
c.push(tcap("Table 4. Algorithm parameters."));
c.push(TA);
c.push(H2("4.4 Protocol"));
c.push(P("Population size is N = 30. The budget is 30,000 function evaluations for the classical and engineering problems and 10,000·D for the RS suite, identical for all methods and counted exactly (AMO-type loops stop at the first iteration that reaches the budget, so they may exceed it by at most about 2N evaluations). Each method was run 30 times independently with fixed seeds (1000–1029). We report the mean and standard deviation of the best value found."));
c.push(H2("4.5 Statistical analysis"));
c.push(P(`Pairwise comparisons against AN-AMO-S use the Wilcoxon rank-sum test at α = 0.05 on the 30 final values of each problem. Because many problems are tested, we report both the raw result and the result after Holm correction within each comparison, and the Vargha–Delaney effect size A12 (the probability that AN-AMO-S gives a better value than the other method; 0.5 means no effect). W/T/L means significantly better / no significant difference / significantly worse for AN-AMO-S. Overall rankings use mean ranks per problem and the Friedman test, followed by a post-hoc comparison of every method with AN-AMO-S (z test on rank differences with Holm correction) ${ci("Derrac2011", "Garcia2010")}. For fixed-dimension and engineering problems, values equal within 10⁻⁶ (relative) or 10⁻⁸ (absolute) are treated as ties.`));
c.push(H2("4.6 Implementation of AMO and verification of the step-2 baseline"));
c.push(P("The study started from the author's own baseline implementation of AMO (src/amo_baseline.py), which draws an independent Gaussian δ for every coordinate in the migration step and decides the population update per individual. We re-implemented it in vectorised form and confirmed that both give the same behaviour (first two rows of Table 5). With these choices, however, AMO converges poorly in 30 dimensions (Sphere ≈ 40 after 500 iterations). Table 5 shows that the migration step is responsible: a scalar δ per individual (one step along the line to the neighbour) is far better, and updating per coordinate improves the result further. We therefore use the configuration in bold. We could not consult the original paper or its code, so whether the original defines δ as a scalar and the update per coordinate must be checked against Li et al. " + ci("Li2014") + "; this is a limitation."));
c.push(tcap("Table 5. Median final value over 10 seeds, 500 iterations, N = 30, D = 30; bounds as in the baseline script (Sphere/Rastrigin ±5.12, Ackley ±32, Griewank ±600)."));
c.push(TB);

c.push(H1("5. Results and Discussion"));
c.push(H2("5.1 Benchmark functions F1–F13 (D = 30)"));
c.push(P(`Table 6 shows the results. On these functions the mean ranks are ${Object.entries(D.group_rank["F1-F13"]).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")}. Against AMO, AN-AMO-S is ${better(D.group_rank["F1-F13"]["AN-AMO-S"], D.group_rank["F1-F13"]["AMO"])} in mean rank; the raw W/T/L on these 13 functions is ${wtl3(D.group_wtl_vs_amo["F1-F13"].raw)} (Holm: ${wtl3(D.group_wtl_vs_amo["F1-F13"].holm)}).`));
c.push(tcap("Table 6. Mean ± standard deviation of the best value over 30 runs, F1–F13 (D = 30). The best mean in each row is in bold."));
c.push(T13);
c.push(H2("5.2 Fixed-dimension functions F14–F23"));
c.push(P(`On F14–F23 (Table 7) the mean ranks are ${Object.entries(D.group_rank["F14-F23"]).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")}. Most of these functions are easy for all methods; the Shekel functions and F20 separate them. Against AMO, the raw W/T/L is ${wtl3(D.group_wtl_vs_amo["F14-F23"].raw)} (Holm: ${wtl3(D.group_wtl_vs_amo["F14-F23"].holm)}).`));
c.push(tcap("Table 7. Mean ± standard deviation of the best value over 30 runs, F14–F23."));
c.push(T23);
c.push(H2("5.3 Engineering design problems and feasibility"));
c.push(P(`Table 8 reports the best feasible objective of E1–E3 and Table 9 the feasibility rate. The mean ranks on the three problems are ${Object.entries(D.group_rank["E1-E3"]).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")}; the sample is only three problems, so this result should not be generalised. The feasibility rate of AN-AMO-S is ${["E1", "E2", "E3"].map((e) => (FEAS["AN-AMO-S"][e] * 100).toFixed(0) + " % on " + e).join(", ")}; the other methods are listed in Table 9.`));
c.push(tcap("Table 8. Mean ± standard deviation of the best feasible objective over 30 runs, E1–E3."));
c.push(TE);
c.push(tcap("Table 9. Feasibility rate: share of the 30 runs whose best penalised solution is feasible (violation ≤ 10⁻⁴)."));
c.push(TF);
if (RS) {
  c.push(H2("5.4 CEC-style shifted and rotated suite"));
  c.push(P(`Tables 10–12 give the results for D = ${RS.dims.join(", ")} (${RS.keys.length} problems in total; MaxFEs = 10,000·D; these are our own shifted/rotated functions, not the official CEC data). The mean ranks of the eight methods over all problems are ${Object.entries(RS.stats.mean_rank).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")} (Friedman χ² = ${RS.stats.chi.toFixed(2)}, p ${pf(RS.stats.p)}).`));
  RS.dims.forEach((d, i) => { c.push(tcap(`Table ${10 + i}. Mean ± standard deviation over 30 runs, RS suite, D = ${d} (best mean in bold).`)); c.push(rsTable(d)); });
  c.push(tcap("Table 13. CEC-style suite: mean ranks per dimension, overall rank, and AN-AMO-S against each method (W/T/L raw and after Holm correction, post-hoc Holm p)."));
  c.push(TRS);
}
const n0 = RS ? 5 : 4;
c.push(H2(`5.${n0} Overall comparison and statistical tests`));
c.push(P(`Table 14 summarises the 26 classical and engineering problems. The Friedman test is significant (χ² = ${ST.chi.toFixed(2)}, p ${pf(ST.p)}). The mean ranks are ${Object.entries(MR).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")}. After Holm correction, the post-hoc test of AN-AMO-S against each method gives p = ${MAINN.filter((a) => a !== "AN-AMO-S").map((a) => `${a}: ${ST.posthoc[a].p_holm < 0.001 ? "< 0.001" : ST.posthoc[a].p_holm.toFixed(3)}`).join(", ")}. AN-AMO-S wins more problems than it loses against PSO, WOA and DE in the raw pairwise tests (W/T/L ${wtl3(cnt(CMP["PSO"], "raw"))}, ${wtl3(cnt(CMP["WOA"], "raw"))} and ${wtl3(cnt(CMP["DE"], "raw"))}), but the Holm-corrected post-hoc p-values do not reach 0.05, whereas against GWO the raw W/T/L is ${wtl3(cnt(CMP["GWO"], "raw"))} and against AMO ${wtl3(cnt(CMP["AMO"], "raw"))} (Holm: ${wtl3(cnt(CMP["AMO"], "holm"))}; median A12 = ${fx(AMOc.a12_median)}). Problems on which AN-AMO-S is significantly better than AMO (raw): ${list(AMOc.raw.w)}; worse: ${list(AMOc.raw.l)}.`));
c.push(tcap("Table 14. Mean ranks (lower is better), W/T/L of AN-AMO-S against each method (raw and Holm-corrected), median A12 and Holm-adjusted post-hoc p-values (26 problems)."));
c.push(TR);
c.push(P("Figure 2 shows convergence curves and Figure 3 box plots for six representative functions.", { keepNext: true }));
c.push(img("../results/convergence.png", 610, 328));
c.push(caption("Figure 2. Mean convergence curves on F1, F5, F8, F9, F10 and F12 (log scale; F8 shifted by 10⁴ for plotting)."));
c.push(img("../results/boxplot.png", 610, 328));
c.push(caption("Figure 3. Box plots of the final values over 30 runs on the same functions."));
if (RS) {
  c.push(img("../results/convergence_rs.png", 610, 328));
  c.push(caption("Figure 4. Mean convergence curves on the CEC-style suite, D = 30."));
}
c.push(H2(`5.${n0 + 1} Test of the hypotheses`));
c.push(tcap("Table 15. Hypotheses H1–H3 (AN-AMO-S vs. AMO)."));
c.push(TH);
c.push(P(`H1 is ${hyp.faster.length > hyp.slower.length + 1 ? "supported" : "not clearly supported"}: AN-AMO-S converges faster on ${hyp.faster.length} unimodal functions and slower on ${hyp.slower.length}. H2 is ${holmA[0] > 0 && holmA[2] === 0 ? "partly supported" : "not supported"}: it is significantly more accurate on ${rawA[0]} problems before correction (${holmA[0]} after Holm), and significantly less accurate on ${rawA[2]} (${holmA[2]} after Holm), but its mean rank is not better than that of AMO. H3 is ${h3.lower.length > h3.higher.length ? "supported" : "not supported"}: the standard deviation is lower on ${h3.lower.length} problems and higher on ${h3.higher.length}.`));
c.push(H2(`5.${n0 + 2} Ablation: radius controls`));
c.push(P(`Table 16 compares the four main versions and Table 17 all eight radius rules. The Friedman test over the four versions gives χ² = ${A4.chi.toFixed(2)}, p ${pf(A4.p)}, and over the eight rules χ² = ${A8.chi.toFixed(2)}, p ${pf(A8.p)}. ${A4.p >= 0.05 ? "The four-version comparison is not significant, so the data do not show that adaptive control is better than a fixed or a random radius." : "The four-version comparison is significant; see the post-hoc results in the repository tables."} The mean ranks are ${Object.entries(A4.mean_rank).sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} ${fx(e[1])}`).join(", ")}. This isolates two effects: the radius size itself (AMO vs. AMO-fixed vs. AMO-rand) and its adaptation (AN-AMO-S).`));
c.push(tcap("Table 16. Controlled ablation of the four main versions (26 problems)."));
c.push(TV4);
c.push(tcap("Table 17. Extended ablation of all eight radius rules (26 problems)."));
c.push(TV8);
c.push(H2(`5.${n0 + 3} Sensitivity to r_max, r_0, θ and patience`));
if (SENS) {
  c.push(P(`Table 18 gives the mean rank of AN-AMO-S on six functions (${SENS.funcs.join(", ")}) when one parameter at a time is changed (the other parameters at their defaults r_max = 7, r_0 = 2, θ = 2, patience = 25). The Friedman test over the ${SENS.settings.length} settings gives χ² = ${SENS.friedman[0].toFixed(2)}, p ${pf(SENS.friedman[1])}. ${SENS.friedman[1] >= 0.05 ? "The differences are not significant, so the results are not very sensitive to these parameters in the tested range." : "The differences are significant, so the parameters matter and the default values were not tuned."} The default setting has mean rank ${fx(SENS.rank[SENS.settings.indexOf("default")])}, whereas the best-ranked setting is ${SENS.settings[SENS.rank.indexOf(Math.min(...SENS.rank))]} (${fx(Math.min(...SENS.rank))}); the default values are therefore not the optimum in this sample, and the differences are ${SENS.friedman[1] >= 0.05 ? "not significant" : "significant"}.`));
  c.push(tcap("Table 18. One-factor-at-a-time sensitivity of AN-AMO-S (mean rank over the six functions; lower is better)."));
  c.push(TS);
}
c.push(H2(`5.${n0 + 4} Run time and complexity in practice`));
c.push(P(`Table 19 gives the mean wall-clock time per run (vectorised Python on one CPU core). AN-AMO-S needs ${TM["AN-AMO-S"].toFixed(3)} s per run against ${TM["AMO"].toFixed(3)} s for AMO on the classical problems, i.e. the controller adds ${(((TM["AN-AMO-S"] / TM["AMO"]) - 1) * 100).toFixed(0)} % to the run time, consistent with the O(N) extra cost of Section 3.5.${RS ? " On the RS suite the time grows roughly linearly with D·MaxFEs/D, as expected for O(T·N·D) algorithms." : ""}`));
c.push(tcap("Table 19. Mean time per run (s)."));
c.push(TTm);
c.push(H2(`5.${n0 + 5} Discussion`));
c.push(P(`The central finding is that the success-based adaptive neighbourhood gives problem-dependent rather than uniform gains: against AMO it is significantly better on ${rawA[0]} problems and worse on ${rawA[2]} (${holmA[0]} and ${holmA[2]} after Holm correction), and its overall mean rank is not better than that of AMO.${RS ? ` On the CEC-style suite it is not better either (raw W/T/L ${wtl3(cnt(RS.cmp["AMO"], "raw"))} against AMO; mean rank ${fx(RS.stats.mean_rank["AN-AMO-S"])} vs. ${fx(RS.stats.mean_rank["AMO"])}), while the AMO family ranks above PSO, DE, GWO and WOA there.` : ""} The ablation shows no significant difference between a fixed radius, a random radius and the adaptive controller (p ${pf(A4.p)}). Because we did not run diagnostic experiments (radius distribution, population diversity), the following explanations are hypotheses, not conclusions. (i) The ring is defined on array indices, which carry no spatial or fitness information, so the radius only changes the size of the pool from which a random partner is drawn (3 up to 15 candidates), and its effect on the search is small. (ii) The population-updating process of AMO already injects exploration through the differential term of Eq. (3). (iii) The success signal of a single greedy selection is noisy, so a radius that reacts at every iteration may fluctuate rather than settle; the counter threshold θ and the stagnation reset of AN-AMO-S reduce but do not remove this effect.`));
c.push(P(`The good result of GWO on F1–F13 is consistent with the fact that many classical functions have their optimum at or near the centre of the search space, which can favour methods that contract towards the leaders; on the other problem groups the ranking changes, which illustrates the No Free Lunch theorems ${ci("Wolpert1997")}. Finally, the effect of the migration step's δ (scalar or per coordinate, Section 4.6) is several orders of magnitude on Sphere, far larger than any difference between the radius rules. This shows how sensitive published pseudo-code can be to small implementation choices, and why such choices must be reported.`));

c.push(H1("6. Conclusion"));
c.push(P(`We tested whether per-individual success-based neighbourhood radii improve AMO. The proposed AN-AMO-S, with an explicit success definition, a shrink threshold and a stagnation reset, was better than the original AMO on ${rawA[0]} of 26 classical and engineering problems, equivalent on ${rawA[1]} and worse on ${rawA[2]} (${holmA[0]}/${holmA[1]}/${holmA[2]} after Holm correction); the hypotheses on convergence speed and stability were not clearly supported, and the ablation against a fixed and a random radius was not significant. No uniform improvement was observed; the controller is useful on part of the problems and statistically indistinguishable elsewhere, at a modest computational cost (about ${(((TM["AN-AMO-S"] / TM["AMO"]) - 1) * 100).toFixed(0)} % more run time in our implementation). We also showed that the δ of the migration step is critical for AMO in 30 dimensions.`));
c.push(H2("Limitations"));
c.push(bullet("The official CEC2014/2017/2020/2022 suites were not run: their data files were not available offline. The CEC-style suite is our own construction (five functions; three in D = 50) and is not comparable with published CEC results; run_cec_opfunu.py is provided for the official suites but was not executed here."));
c.push(bullet("AMO was implemented from its description and the author's baseline, without access to the original code or paper; δ, the per-coordinate update and the rank probability must be verified against the original before claiming a faithful reproduction."));
c.push(bullet("Only three engineering problems, one population size (N = 30) and no method from 2020–2022 are included; the sensitivity study covers six functions and one factor at a time."));
c.push(bullet("Several radius rules and controls were tried on the same problems; AN-AMO-S parameters were fixed in advance, but the earlier rules (AN-AMO, AN-AMO-inv) were developed after seeing results, and the first-stage results are reported in Table 17."));
c.push(bullet("The literature review is based on titles and summaries; the research-gap statement should be checked against the full texts, and some reference details are still to be completed (marked TO COMPLETE)."));
c.push(P("Future work. Define neighbourhoods by fitness or distance rather than by array index; adapt from the success history of several iterations (as in SHADE); run the official CEC suites in D = 10, 30, 50; compare with recent methods (HHO, SMA and the 2020–2022 methods of the course list); and run diagnostic experiments on diversity and radius dynamics."));

c.push(H1("Appendix A. Code and data availability"));
c.push(P("The code (src/, experiments/), random seeds, raw results (results/raw.pkl, results/raw_rs.pkl) and the scripts that generate every table and figure of this paper are in the accompanying GitHub repository. [Add the repository link and, if required, a Zenodo DOI.] The benchmark implementations were verified against known optimum values (experiments/verify_benchmarks.py). Re-running experiments/run.py, run_sensitivity.py and run_rs.py reproduces the results (about 11 minutes, 4 minutes and 90 minutes on one CPU core, respectively)."));
c.push(H1("Declaration"));
c.push(P("The code and this draft were developed with the help of an AI assistant (Claude, Anthropic); the experiments were run and the results are those produced by the repository code. [Adjust this statement to your course or journal rules.]"));

c.push(H1("References"));
const fmtAuthors = (a) => a.map((n) => { const [l, f] = n.split(", "); return f ? f.split(" ").map((w) => w[0] + ".").join(" ") + " " + l : l; }).join(", ");
REFS.forEach((r, i) => {
  const parts = [fmtAuthors(r.authors) + (r.year ? ` (${r.year}). ` : " (year?). "), r.title + ". ", r.journal + (r.volume ? ", " + r.volume : "") + (r.number ? `(${r.number})` : "") + (r.pages ? ", " + r.pages.replace("-", "–") : "") + ". ",
    r.doi ? "doi:" + r.doi + ". " : (r.url ? r.url + " " : ""), r.note ? "[" + r.note + "]" : ""].join("");
  c.push(new Paragraph({ spacing: { after: 70 }, indent: { left: 500, hanging: 500 }, alignment: AlignmentType.LEFT, children: [new TextRun({ text: `[${i + 1}]  ${parts}`, size: 20 })] }));
});
c.push(P("Details marked TO COMPLETE could not be verified and must be completed from the publisher page or Google Scholar before submission. refs.bib (BibTeX) and refs.ris (EndNote/Zotero/Mendeley) in the repository contain the same list.", { italics: true, size: 20, align: AlignmentType.LEFT }));


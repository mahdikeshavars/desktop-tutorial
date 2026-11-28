const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, HeadingLevel, WidthType, ShadingType, BorderStyle, TabStopType,
  LevelFormat, Footer, PageNumber,
} = require("docx");

const D = JSON.parse(fs.readFileSync("../results/doc_data.json", "utf8"));
const FONT = "Times New Roman";

const P = (text, o = {}) => new Paragraph({
  alignment: o.align || AlignmentType.JUSTIFIED,
  spacing: { after: o.after ?? 120, line: 276 },
  indent: o.indent,
  keepNext: o.keepNext,
  children: Array.isArray(text) ? text : [new TextRun({ text, bold: o.bold, italics: o.italics, size: o.size })],
});
const R = (text, o = {}) => new TextRun({ text, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const bullet = (t) => new Paragraph({ numbering: { reference: "b", level: 0 }, spacing: { after: 60 }, alignment: AlignmentType.JUSTIFIED, children: Array.isArray(t) ? t : [new TextRun(t)] });
const eq = (text, n) => new Paragraph({
  spacing: { before: 60, after: 120 },
  tabStops: [{ type: TabStopType.CENTER, position: 4513 }, { type: TabStopType.RIGHT, position: 9026 }],
  children: [new TextRun({ text: "\t" + text + "\t(" + n + ")", italics: true })],
});
const caption = (t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: [new TextRun({ text: t, size: 20 })] });
const tcap = (t) => new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 }, children: [new TextRun({ text: t, size: 20 })] });

const border = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
function table(widths, rows, o = {}) {
  const sz = o.size || 17;
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      children: r.map((c, ci) => {
        const cell = typeof c === "object" ? c : { t: c };
        return new TableCell({
          width: { size: widths[ci], type: WidthType.DXA },
          borders,
          shading: ri === 0 ? { fill: "E7E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined,
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          children: [new Paragraph({
            alignment: ci === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
            children: [new TextRun({ text: cell.t, size: sz, bold: ri === 0 || cell.b })],
          })],
        });
      }),
    })),
  });
}

// ---------- tables ----------
const t1 = [["Func", "PSO", "GWO", "WOA", "AMO", "AN-AMO"]].concat(
  D.rows.map((r) => [r.f].concat(r.cells.map((c, i) => ({ t: c, b: i === r.best })))));
const T1 = table([701, 1665, 1665, 1665, 1665, 1665], t1, { size: 15 });

const TL = table([620, 2900, 760, 1300, 3446], [
  ["Ref.", "Authors", "Year", "Category", "Main idea / topic"],
  ["[3]", "Li, Zhang, Yin", "2013", "Original", "Introduces AMO"],
  ["[9]", "Cao, Li, Wang", "2013", "Variant", "Opposition-based learning against premature convergence"],
  ["[10]", "Ma, Luo, Zhou, Chen, Li", "2015", "Variant", "Improved AMO for clustering analysis"],
  ["[11]", "Luo, Ma, Zhou", "2016", "Variant", "New migration process for global numerical optimization"],
  ["[12]", "Hou, Gao, Chen", "2016", "Variant", "Information-entropy-based AMO for data clustering"],
  ["[13]", "(see IEEE page)", "2016", "Variant", "Lévy-flight strategy combined with AMO"],
  ["[14]", "Gülcü", "2021/22", "Variant", "Improved AMO (IAMO) to train feed-forward neural networks"],
  ["[15]", "Ülker, Ülker", "2016", "Application", "Antenna array design"],
  ["[16]", "Ülker", "2018", "Application", "Elitist AMO (ELAMO) for the travelling salesman problem"],
  ["[17]", "Son et al.", "2018", "Application", "ARM-AMO: association rule mining"],
  ["[18]", "Dash, Subhashini, Chinta", "2022", "Application", "Boundary-assigned AMO for optimal power flow"],
  ["[19]", "Rai, Kushwah", "n/a", "Review", "Survey specifically on AMO"],
  ["[20]", "Dragoi, Dafinescu", "2021", "Review", "Metaheuristics inspired from the animal kingdom"],
  ["[21]", "Rajwar, Deep, Das", "2023", "Review", "Exhaustive review of metaheuristics: taxonomy, applications, challenges"],
  ["[22]", "Liu et al.", "2022", "Review", "Three decades of swarm optimisation: survey and taxonomy"],
], { size: 17 });

const TB = table([3700, 1331, 1331, 1332, 1332], [
  ["AMO implementation choice", "Sphere", "Rastrigin", "Ackley", "Griewank"],
  [{ t: "Step-2 baseline code (random neighbour, vector δ, per-individual update)", b: true }, "3.83e+01", "3.12e+02", "2.00e+01", "1.32e+02"],
  ["Same, vectorised re-implementation", "4.30e+01", "2.90e+02", "2.00e+01", "1.49e+02"],
  ["random neighbour, vector δ, per-dimension update", "4.57e+00", "1.24e+02", "1.99e+01", "1.67e+01"],
  ["random neighbour, scalar δ, per-individual update", "3.16e−05", "3.00e+01", "4.02e+00", "4.95e−02"],
  [{ t: "random neighbour, scalar δ, per-dimension update (used here)", b: true }, "1.34e−16", "2.02e+01", "1.69e−07", "7.40e−03"],
  ["neighbour mean, scalar δ, per-dimension update", "2.30e−14", "6.12e+01", "2.65e+00", "3.81e−02"],
], { size: 16 });

const T2 = table([2200, 1700, 1700, 1700, 1726], [
  ["AN-AMO vs.", "Wins (+)", "Ties (=)", "Losses (−)", "Mean rank"],
  ["PSO", "10", "1", "2", "4.00"],
  ["GWO", "3", "0", "10", "1.92"],
  ["WOA", "4", "3", "6", "3.15"],
  ["AMO", "5", "4", "4", "2.77"],
  [{ t: "AN-AMO (itself)", b: true }, "–", "–", "–", "3.15"],
]);

const T3 = table([1900, 2900, 2100, 2126], [
  ["Variant", "Radius rule", "W/T/L of variant vs. AMO", "Mean rank (5 variants)"],
  ["AMO (base)", "fixed, r = 2", "–", "2.31"],
  ["AMO-time", "r(t) = round(r_max(1−t/T)²)", "0 / 11 / 2", "3.54"],
  ["AN-AMO", "success → r−1, failure → r+1", "5 / 4 / 4", "2.92"],
  ["AN-AMO-T", "AN-AMO capped by r(t)", "0 / 10 / 3", "3.31"],
  ["AN-AMO-inv", "success → r+1, failure → r−1", "3 / 7 / 3", "2.92"],
]);

const img = (f, w, h) => new Paragraph({
  alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120 },
  children: [new ImageRun({ type: "png", data: fs.readFileSync(f), transformation: { width: w, height: h },
    altText: { title: f, description: f, name: f } })],
});

// ---------- content ----------
const c = [];
c.push(new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER,
  children: [new TextRun("Success-Based Adaptive Neighbourhood for Animal Migration Optimization: An Empirical Study on Classical Benchmarks")] }));
c.push(P("Mehdi Keshavarz", { align: AlignmentType.CENTER, bold: true, after: 40 }));
c.push(P("Course project, Artificial Intelligence (Metaheuristic Algorithms)", { align: AlignmentType.CENTER, italics: true, after: 240 }));

c.push(H1("Abstract"));
c.push(P("Animal Migration Optimization (AMO) moves each individual relative to a neighbour on a fixed ring topology and then partially regenerates the population with a differential-evolution-like rule. This paper asks whether letting every individual adapt the size of its own neighbourhood improves AMO. We study a success-based adaptive-radius rule (AN-AMO) together with an inverse rule and two time-based rules as ablations, on the 13 classical scalable benchmark functions F1–F13 (D = 30). All methods use the same budget of 30,000 function evaluations and are compared over 30 independent runs with Wilcoxon rank-sum and Friedman tests against PSO, GWO, WOA and the original AMO. AN-AMO is significantly better than the original AMO on 5 functions, worse on 4 and equivalent on 4, and the Friedman test over the five AMO variants is not significant (p = 0.336); GWO ranks first overall. Hence the adaptive neighbourhood gives no consistent improvement. We also report an implementation finding: in 30 dimensions, drawing an independent Gaussian step per coordinate in the migration phase prevents AMO from converging, whereas one scalar step per individual works well. We discuss limitations and possible reasons for the negative outcome."));
c.push(P([R("Keywords: ", { bold: true }), R("metaheuristics; animal migration optimization; adaptive neighbourhood; global optimization; Wilcoxon test; negative result")], { align: AlignmentType.LEFT }));

c.push(H1("1. Introduction"));
c.push(P("Population-based metaheuristics are widely used for continuous global optimization, and their behaviour is governed by the balance between exploration and exploitation. The No Free Lunch theorems state that no algorithm is best on all problems [1], so a claim about a new variant must be tied to the class of problems on which it helps. A further caution is that many newly proposed methods differ from existing ones mainly in their metaphor [2]; a useful contribution therefore needs a clear, testable mechanism and a fair experimental comparison."));
c.push(P("AMO [3] simulates the migration of animal groups with two processes: a migration process, in which each individual moves relative to a neighbour on a ring topology, and a population-updating process, in which individuals are partially replaced using a differential-evolution-like rule. In the original formulation the neighbourhood size is constant. We hypothesised that letting each individual adapt its neighbourhood radius to its own recent success would improve the exploration–exploitation balance."));
c.push(P("The contributions of this study are:", { after: 60 }));
c.push(bullet("a per-individual, success-based adaptive neighbourhood radius for AMO (AN-AMO) and three related rules used as ablations;"));
c.push(bullet("a controlled comparison with PSO, GWO, WOA and the original AMO under an equal evaluation budget, with 30 independent runs and non-parametric tests;"));
c.push(bullet("a documented implementation finding about the migration step of AMO in 30 dimensions (Section 4.1);"));
c.push(bullet("an honest report that the hypothesised improvement was not obtained, together with the list of all variants tried."));

c.push(H1("2. Related Work"));
c.push(P("Classical swarm and evolutionary methods such as PSO [4] and later nature-inspired methods such as GWO [5] and WOA [6] are standard baselines in this field, and the benchmark suites introduced by Yao et al. [7] remain the usual first test. AMO was introduced by Li et al. [3]. Table 1 lists the 15 papers reviewed for this study: the original paper, six variants, four applications and four reviews."));
c.push(P("Variants. Existing AMO variants modify the search strategy or adapt it to a task. Opposition-based learning was added to reduce premature convergence [9]; clustering-oriented versions include an improved AMO for clustering analysis [10] and an information-entropy-based version for data clustering [12]; a different migration process was proposed for global numerical optimization [11]; a Lévy-flight strategy was combined with AMO [13]; and an improved AMO (IAMO) was used to train feed-forward neural networks [14]."));
c.push(P("Applications. AMO and its variants have been applied to antenna array design [15], the travelling salesman problem with an elitist version [16], association rule mining [17] and optimal power flow with a boundary-assigned version [18]."));
c.push(P("Reviews. One survey is devoted to AMO [19]; the others place AMO in broader taxonomies of animal-inspired metaheuristics [20], metaheuristics in general [21] and swarm optimisation [22]."));
c.push(P("Research gap. Judging by the titles and summaries of the 15 papers (we did not check each full text for this point), none of them is dedicated to a per-individual adaptive neighbourhood in the migration phase, which is the topic of this paper."));
c.push(tcap("Table 1. The 15 papers reviewed (details and DOIs in the reference list)."));
c.push(TL);

c.push(H1("3. Methods"));
c.push(H2("3.1 Animal Migration Optimization (baseline)"));
c.push(P("Let X = {x_1, …, x_N} be the population in D dimensions, with objective f to be minimised. In the migration process each individual i selects one neighbour x_nb(i) at random from its ring neighbourhood (offset in [−r, r], itself included; the original setting is r = 2, i.e. five candidates) and moves:"));
c.push(eq("x_i′ = x_i + δ · (x_nb(i) − x_i),   δ ~ N(0, 1)", 1));
c.push(P("where δ is one scalar per individual, and x_i′ replaces x_i only if it is better (greedy selection). In the population-updating process the individuals are ranked, and the probability of keeping a coordinate is:"));
c.push(eq("P_i = (N − rank_i + 1) / N", 2));
c.push(P("so the best individual has P = 1 and the worst P = 1/N. For each coordinate j, if a uniform random number exceeds P_i the coordinate is regenerated by"));
c.push(eq("x_ij′ = x_{r1,j} + rand · (x_{best,j} − x_ij) + rand · (x_{r2,j} − x_ij)", 3));
c.push(P("where i, r1 and r2 are pairwise different; greedy selection is again applied."));
c.push(H2("3.2 Adaptive neighbourhood (proposed variants)"));
c.push(P("In AN-AMO every individual i has its own integer radius r_i ∈ [1, r_max], with r_max = ⌊N/4⌋ = 7 and r_i = 2 initially. The neighbour in Eq. 1 is drawn from the 2r_i + 1 ring positions around i. After the migration step, r_i is updated from the outcome of the greedy selection:"));
c.push(eq("AN-AMO:  r_i ← max(1, r_i − 1) if success;  min(r_max, r_i + 1) if failure", 4));
c.push(eq("AN-AMO-inv:  r_i ← min(r_max, r_i + 1) if success;  max(1, r_i − 1) if failure", 5));
c.push(P("AN-AMO (Eq. 4) is the primary, pre-specified hypothesis: success shrinks the neighbourhood to refine locally, failure widens it to look for new partners. AN-AMO-inv (Eq. 5) is its inverse and was added afterwards. Two further variants are ablations: AMO-time, where all radii follow r(t) = round(r_max (1 − t/T)²) with t/T the fraction of the evaluation budget used, and AN-AMO-T, where Eq. 4 is capped from above by r(t). The extra cost per iteration is O(N), so the complexity stays O(T·N·D)."));
c.push(P("Algorithm 1 (AN-AMO). Initialise X uniformly, evaluate, set r_i = 2. While the evaluation budget is not exhausted: (1) for each i choose a ring neighbour within radius r_i and generate x_i′ (Eq. 1) with greedy selection; (2) update r_i (Eq. 4); (3) rank the population and compute P_i (Eq. 2); (4) regenerate coordinates (Eq. 3) with greedy selection. Return the best individual.", { italics: true }));

c.push(H1("4. Experimental Design"));
c.push(H2("4.1 Implementation of AMO and verification of the step-2 baseline"));
c.push(P("The study started from the author's own baseline implementation of AMO (src/amo_baseline.py in the repository), which draws an independent Gaussian δ for every coordinate in the migration step and decides the population update per individual. We re-implemented it in vectorised form and confirmed that the two give the same behaviour (first two rows of Table 2). However, with these choices AMO converges poorly in 30 dimensions (Sphere ≈ 40 after 500 iterations). Table 2 shows that the migration step is responsible: a scalar δ per individual (one step along the line to the neighbour) is far better, and updating per coordinate improves further. We therefore use the configuration in bold in Table 2. We could not consult the original paper or its code while doing this, so whether the original defines δ as a scalar and the update per coordinate must be checked against [3]; this choice is a limitation of the present study."));
c.push(tcap("Table 2. Median final value over 10 seeds, 500 iterations, N = 30, D = 30, bounds as in the baseline script (Sphere/Rastrigin ±5.12, Ackley ±32, Griewank ±600)."));
c.push(TB);
c.push(H2("4.2 Setup"));
c.push(P("Benchmark. The 13 scalable functions F1–F13 of Yao et al. [7] with D = 30: F1–F7 are unimodal and F8–F13 multimodal. Population size is N = 30 for all methods and the budget is 30,000 function evaluations, counted exactly (the AMO loop stops at the first iteration that reaches the budget, so it can exceed it by at most about 2N evaluations). Each method was run 30 times independently with fixed seeds (1000–1029), so the study is reproducible."));
c.push(P("Baselines. PSO with inertia weight decreasing from 0.9 to 0.4 and c1 = c2 = 2; standard GWO; standard WOA; original AMO (r = 2). All are our own implementations from the descriptions in the literature."));
c.push(P("Statistics. For each function we report the mean and standard deviation of the best value found. Pairwise comparisons use the Wilcoxon rank-sum test at α = 0.05 (W/T/L = significantly better / no significant difference / significantly worse); the overall ranking uses mean ranks and the Friedman test over the 13 functions [8]."));
c.push(P("Disclosure. Four adaptation rules were tried on the same benchmark set (AN-AMO, AN-AMO-T, AMO-time, AN-AMO-inv) and all are reported. AN-AMO is the pre-specified method; AN-AMO-inv was added later. No correction for multiple comparisons was applied and the parameters r_max and the initial radius were not tuned."));

c.push(H1("5. Results"));
c.push(H2("5.1 Comparison with other algorithms"));
c.push(P("Table 3 shows the results and Table 4 summarises the pairwise tests. GWO obtains the best mean on most unimodal functions and on F9–F11. AN-AMO is clearly better than PSO (10 wins, 2 losses), but worse than GWO on 10 functions (better on F8, F12 and F13) and mixed against WOA (4/3/6). Against the original AMO it is better on F1, F3, F8, F9 and F12, worse on F2, F4, F6 and F13, and equivalent on the rest (5/4/4). The Friedman test over the five methods is significant (χ² = 11.75, p = 0.019), driven mainly by GWO (mean rank 1.92) and PSO (4.00); AN-AMO (3.15) ranks below the original AMO (2.77)."));
c.push(tcap("Table 3. Mean ± standard deviation over 30 runs (D = 30, 30,000 FEs). The best mean in each row is in bold."));
c.push(T1);
c.push(tcap("Table 4. Wilcoxon rank-sum summary of AN-AMO against each method (α = 0.05) and Friedman mean ranks."));
c.push(T2);
c.push(P("Friedman χ² = 11.75, p = 0.019.", { align: AlignmentType.CENTER, size: 20 }));
c.push(img("../results/convergence.png", 610, 328));
c.push(caption("Figure 1. Mean convergence curves on F1, F5, F8, F9, F10 and F12 (log scale; F8 shifted by 10⁴ for plotting)."));
c.push(img("../results/boxplot.png", 610, 328));
c.push(caption("Figure 2. Box plots of the final values over 30 runs on the same functions."));
c.push(H2("5.2 Ablation of the radius rule"));
c.push(P("Table 5 compares the five AMO variants. No variant is consistently better than the original AMO. The Friedman test over the five variants is not significant (χ² = 4.55, p = 0.336), and the mean ranks are close (2.31 to 3.54). AN-AMO and AN-AMO-inv beat AMO on some functions (5 and 3) and lose on others (4 and 3), while the two time-based rules (AMO-time and AN-AMO-T) never beat AMO and lose on 2 and 3 functions. The success-based rules therefore change which functions are solved better, but not the overall performance."));
c.push(tcap("Table 5. Ablation: radius rule, W/T/L of each variant against AMO and Friedman mean ranks over the five variants."));
c.push(T3);

c.push(H1("6. Discussion"));
c.push(P("The central finding is that the success-based adaptive neighbourhood did not give a consistent improvement over AMO in our setting: gains on F1, F3, F8, F9 and F12 are offset by losses on F2, F4, F6 and F13, and the overall rank is not better. Because we did not run diagnostic experiments (for example tracking the radius distribution or the population diversity over time), the following explanations are hypotheses, not conclusions. (i) The ring is defined on array indices, which carry no spatial or fitness information, so the radius only changes the size of the pool from which a random partner is drawn (5 up to 15 candidates), and the effect on the search may be small. (ii) The population-updating process of AMO already injects exploration through the differential term of Eq. 3. (iii) The success signal of a single greedy selection is noisy, so a radius that reacts at every iteration may fluctuate rather than settle on a useful value."));
c.push(P("The strong result of GWO on this suite is consistent with the fact that many classical functions have their optimum at or near the centre of the search space, which can favour methods that contract towards the leaders. This is a property of the benchmark, so conclusions should not be generalised to other problem classes [1]."));
c.push(P("The implementation finding of Section 4.1 is at least as important as the adaptive rule: the effect of the migration step's δ (scalar or per coordinate) is several orders of magnitude on Sphere, far larger than any difference between the radius rules. This shows how sensitive published pseudo-code can be to small implementation choices, and why the choices must be reported."));
c.push(H2("Limitations"));
c.push(bullet("AMO was implemented from the algorithm description and the author's baseline, without access to the original code or paper during this study; δ, the per-coordinate update and the rank probability must be verified against [3] before claiming a faithful reproduction of the original results."));
c.push(bullet("Only 13 classical functions at D = 30, one population size and one budget were tested; no CEC suite and no engineering problems."));
c.push(bullet("Four variants were evaluated on the same functions without multiple-comparison correction; individual significant differences should not be over-interpreted."));
c.push(bullet("The literature review is based on titles and summaries; full texts were not all analysed for the research-gap statement."));

c.push(H1("7. Conclusion"));
c.push(P("We tested whether per-individual adaptive neighbourhood radii improve AMO. On 13 benchmark functions with 30 independent runs, the success-based rule AN-AMO was better than the original AMO on 5 functions, worse on 4 and equivalent on 4, no variant differed significantly in the overall ranking, and GWO was the best method overall. We also showed that the migration step's δ (scalar versus per coordinate) is critical for AMO in 30 dimensions. Future work could test other mechanisms (Lévy flights, opposition-based learning, chaotic maps), define neighbourhoods by fitness or distance rather than by array index, use the CEC suites and constrained engineering problems, and run diagnostic experiments on diversity and radius dynamics."));

c.push(H1("Declaration"));
c.push(P("The code, random seeds and raw results are available in the accompanying repository (src/, experiments/, results/). All numbers in this paper were produced by that code. The code and this draft were developed with the help of an AI assistant (Claude, Anthropic). [Add the GitHub link and adjust this statement to your course or journal rules.]"));

c.push(H1("References"));
const refs = [
  "Wolpert, D.H., Macready, W.G. (1997). No free lunch theorems for optimization. IEEE Transactions on Evolutionary Computation, 1(1), 67–82.",
  "Sörensen, K. (2015). Metaheuristics—the metaphor exposed. International Transactions in Operational Research, 22(1), 3–18.",
  "Li, X., Zhang, J., Yin, M. (2014; online 2013). Animal migration optimization: an optimization algorithm inspired by animal migration behavior. Neural Computing and Applications, 24. doi:10.1007/s00521-013-1433-8",
  "Kennedy, J., Eberhart, R. (1995). Particle swarm optimization. Proc. IEEE International Conference on Neural Networks.",
  "Mirjalili, S., Mirjalili, S.M., Lewis, A. (2014). Grey wolf optimizer. Advances in Engineering Software, 69, 46–61.",
  "Mirjalili, S., Lewis, A. (2016). The whale optimization algorithm. Advances in Engineering Software, 95, 51–67.",
  "Yao, X., Liu, Y., Lin, G. (1999). Evolutionary programming made faster. IEEE Transactions on Evolutionary Computation, 3(2), 82–102.",
  "Derrac, J., García, S., Molina, D., Herrera, F. (2011). A practical tutorial on the use of nonparametric statistical tests as a methodology for comparing evolutionary and swarm intelligence algorithms. Swarm and Evolutionary Computation, 1(1), 3–18.",
  "Cao, Y., Li, X., Wang, J. (2013). Opposition-based animal migration optimization. [journal/volume to verify] doi:10.1155/2013/308250",
  "Ma, M., Luo, Q., Zhou, Y., Chen, X., Li, L. (2015). An improved animal migration optimization algorithm for clustering analysis. [journal/volume to verify] doi:10.1155/2015/194792",
  "Luo, Q., Ma, M., Zhou, Y. (2016). A novel animal migration algorithm for global numerical optimization. [journal/volume to verify] doi:10.2298/CSIS141229041L",
  "Hou, L., Gao, J., Chen, R. (2016). An information entropy-based animal migration optimization algorithm for data clustering. Entropy, 18(5). doi:10.3390/e18050185",
  "[Authors to verify on the IEEE page] (2016). Levy flight based animal migration optimization algorithm. [IEEE conference] doi:10.1109/ICRAIE.2016.7939570",
  "Gülcü, Ş. (2021/2022). An improved animal migration optimization algorithm to train the feed-forward artificial neural networks. [journal to verify] https://pmc.ncbi.nlm.nih.gov/articles/PMC8578534/",
  "Ülker, E.D., Ülker, S. (2016). Antenna design using animal migration optimisation algorithm. [journal to verify] doi:10.1049/joe.2016.0123",
  "Ülker, E. (2018). An elitist approach for solving the traveling salesman problem using an animal migration optimization algorithm. [journal to verify] doi:10.3906/elk-1705-61",
  "Son, L.H., et al. (2018). ARM–AMO: an efficient association rule mining algorithm based on animal migration optimization. Knowledge-Based Systems. doi:10.1016/j.knosys.2018.04.038",
  "Dash, S.P., Subhashini, K.R., Chinta, P. (2022). Development of a boundary assigned animal migration optimization algorithm and its application to optimal power flow study. Expert Systems with Applications. doi:10.1016/j.eswa.2022.116776",
  "Rai, R., Kushwah, V.S. (year to verify). Animal migration optimization: a survey. https://ijcseonline.org/index.php/j/article/view/1283",
  "Dragoi, E.N., Dafinescu, V. (2021). Review of metaheuristics inspired from the animal kingdom. Mathematics, 9(18), 2335. doi:10.3390/math9182335",
  "Rajwar, K., Deep, K., Das, S. (2023). An exhaustive review of the metaheuristic algorithms for search and optimization: taxonomy, applications, and open challenges. Artificial Intelligence Review. doi:10.1007/s10462-023-10470-y",
  "Liu, J., et al. (2022). A survey, taxonomy and progress evaluation of three decades of swarm optimisation. Artificial Intelligence Review. doi:10.1007/s10462-021-10095-z",
];
refs.forEach((r, i) => c.push(new Paragraph({ spacing: { after: 80 }, indent: { left: 500, hanging: 500 }, alignment: AlignmentType.LEFT,
  children: [new TextRun({ text: `[${i + 1}]  ${r}`, size: 21 })] })));
c.push(P("Entries [9]–[22] come from the author's literature-review file; items marked “verify” were incomplete there. Please check every reference (authors, year, journal, volume, pages) on Google Scholar or the publisher page before submission.", { italics: true, size: 20, align: AlignmentType.LEFT }));

const doc = new Document({
  creator: "Mehdi Keshavarz",
  title: "Success-Based Adaptive Neighbourhood for AMO",
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 34, bold: true }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 23, bold: true, italics: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] }) },
    children: c,
  }],
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync("AN-AMO-paper.docx", b); console.log("ok"); });

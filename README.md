# Adaptive Neighbourhood for Animal Migration Optimization (AN-AMO)

Course project, Artificial Intelligence (metaheuristic algorithms) — Mehdi Keshavarz.

This repository studies whether a **per-individual adaptive neighbourhood radius** improves
Animal Migration Optimization (AMO, Li, Zhang & Yin, *Neural Computing and Applications*, 2014)
on the 13 classical scalable benchmark functions F1–F13 (D = 30).

## Main finding (negative result)

The success-based adaptive neighbourhood (AN-AMO) gives **no consistent improvement** over the original AMO:
vs AMO it is better on 5 functions, worse on 4 and equivalent on 4 (Wilcoxon rank-sum, alpha = 0.05);
the Friedman test over the five AMO variants is not significant (chi2 = 4.55, p = 0.336).
GWO obtained the best overall rank. Details, tables and discussion: `paper/AN-AMO-paper.docx`.

| Method | Mean rank (13 functions) |
|---|---|
| GWO | 1.92 |
| AMO | 2.77 |
| WOA | 3.15 |
| AN-AMO | 3.15 |
| PSO | 4.00 |

Friedman test over these five methods: chi2 = 11.75, p = 0.019.

### Implementation finding about AMO

`src/amo_baseline.py` (the author's step-2 baseline) draws an independent Gaussian step per coordinate in the
migration phase; in 30 dimensions this almost never produces an improvement, and AMO barely converges
(Sphere about 40 after 500 iterations). One scalar step per individual and a per-coordinate population update
(used in `src/algorithms.py`) reach about 1e-16. See `results/baseline_check.txt` (`experiments/verify_baseline.py`).
Whether this matches the original paper must still be checked against Li et al. (2014).

## Variants

| Name | Neighbourhood radius rule |
|---|---|
| `AMO` (`base`) | fixed ring radius r = 2 (original, 5 candidates) |
| `AMO-time` (`time`) | r(t) = round(r_max (1 - FEs/MaxFEs)^2) |
| `AN-AMO` (`an`) | success -> r-1, failure -> r+1 (pre-specified proposal) |
| `AN-AMO-T` (`an_time`) | `AN-AMO` capped by the time schedule |
| `AN-AMO-inv` (`an_inv`) | success -> r+1, failure -> r-1 (added later, post-hoc) |

All four adaptive rules that were tried are reported; none was tuned and no correction for
multiple comparisons was applied.

## Experimental setup

- Functions F1–F13 (Yao et al., 1999), D = 30; population N = 30; 30,000 function evaluations.
- Exact FE counting; 30 independent runs, seeds 1000–1029.
- Baselines: PSO, GWO, WOA (own implementations), original AMO.
- Tests: Wilcoxon rank-sum (alpha = 0.05), Friedman mean ranks.

## Repository structure

```
src/amo_baseline.py      the author's step-2 baseline (kept unchanged)
src/amo_flex.py          vectorised AMO with switchable choices (used for the verification)
src/benchmarks.py        benchmark functions F1-F13
src/algorithms.py        AMO variants, PSO, GWO, WOA (equal-FE budget)
experiments/run.py       main experiment (8 algorithms x 13 functions x 30 runs, ~6 min on 1 CPU)
experiments/analyze.py   tables (CSV), statistical tests, plots
experiments/verify_baseline.py  baseline vs re-implementation and implementation-choice diagnosis
experiments/make_doc_data.py    table data for the paper script
results/                 raw.pkl, table_main.csv, table_ablation.csv, convergence.png, boxplot.png, baseline_check.txt
paper/                   AN-AMO-paper.docx and the script that generated it
docs/                    literature review file (15 Google Scholar articles, step 1)
```

## Reproduce

```bash
pip install -r requirements.txt
cd experiments
python run.py 30             # writes ../results/raw.pkl
python analyze.py            # tables + figures in ../results
python verify_baseline.py > ../results/baseline_check.txt
python make_doc_data.py      # optional, for the paper script
```

Run the scripts from inside `experiments/` (they use relative paths).
The saved `results/raw.pkl` already contains the results used in the paper.

## Limitations

- AMO was implemented from the algorithm description and the baseline script, not from the original code;
  the scalar delta, per-coordinate update and rank probability must be checked against the original paper.
- Only classical benchmarks at one dimension and one budget; no CEC suite or engineering problems.
- Some entries of the literature review (journal, year, authors) were incomplete and must be verified before submission.

## AI assistance

The code and the paper draft were developed with the help of an AI assistant (Claude, Anthropic).
The experiments were run and the numbers verified by the author. Edit this section to match your
course's disclosure rules.

## License

MIT (see `LICENSE`).

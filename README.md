# Adaptive Neighbourhood Control for Animal Migration Optimization (AN-AMO-S)

Course project, Artificial Intelligence (metaheuristic algorithms) — Mehdi Keshavarz.

Does a **per-individual, success-based neighbourhood radius** improve Animal Migration Optimization
(AMO, Li, Zhang & Yin, 2014)? The proposed **AN-AMO-S** uses a success counter with threshold `theta`
(the radius may shrink only after `theta` successes), grows the radius after a failure, and resets all radii
to `r_max` after `patience` iterations without improvement of the best solution.

## Main findings (see `paper/AN-AMO-paper.docx`)

- No uniform improvement over AMO: adaptive control helps on part of the problems and is statistically
  indistinguishable elsewhere (Wilcoxon rank-sum with Holm correction, Vargha-Delaney A12, Friedman + Holm post-hoc).
- Controlled ablation: AMO (r = 2), AMO-fixed (r = 4), AMO-rand (random radius), AN-AMO-S, plus four earlier rules.
- Feasibility rate, parameter sensitivity (r_max, r_0, theta, patience), complexity and run time are reported.
- Implementation finding: an independent Gaussian step per coordinate in AMO's migration phase
  (`src/amo_baseline.py`) prevents convergence in 30 dimensions; one scalar step per individual works
  (`results/baseline_check.txt`). Check against the original paper.

## Problems and protocol

- 26 classical/engineering problems: F1-F13 (D = 30), F14-F23 (fixed dimension), E1-E3 (spring, pressure vessel, welded beam),
  30,000 function evaluations, N = 30, 30 independent runs (seeds 1000-1029).
- CEC-style shifted/rotated suite **built for this study** (`src/benchmarks_rs.py`): RS1, RS3, RS4, RS6, RS8 in D = 10, 30
  and RS1, RS4, RS8 in D = 50, MaxFEs = 10,000 x D. **These are not the official CEC functions.**
  `experiments/run_cec_opfunu.py` runs the official suites with the `opfunu` package; it could not be executed
  where this repository was prepared (no network / data files) and is untested.

## Repository structure

```
src/amo_baseline.py        the author's step-2 baseline (unchanged)
src/amo_flex.py            vectorised AMO with switchable choices (verification)
src/benchmarks.py          F1-F23 and E1-E3 (constraint-aware)
src/benchmarks_rs.py       CEC-style shifted/rotated functions (own shift/rotation data)
src/algorithms.py          AMO variants incl. AN-AMO-S, PSO, DE, GWO, WOA
experiments/run.py         classical + engineering experiments (merges into results/raw.pkl)
experiments/run_rs.py      CEC-style suite, D = 10/30/50 (results/raw_rs.pkl)
experiments/run_sensitivity.py   one-factor-at-a-time sensitivity of AN-AMO-S
experiments/analyze.py     tables, Holm/A12/Friedman, figures, results/paper_data.json
experiments/verify_baseline.py, verify_benchmarks.py, flowchart.py, run_cec_opfunu.py
results/                   raw data, CSV tables, figures, paper_data.json
paper/                     paper (docx), make_paper.js, refs.py -> refs.bib / refs.ris, Persian summary (PDF)
docs/                      literature review file (15 Google Scholar articles)
```

## Reproduce

```bash
pip install -r requirements.txt
cd experiments
python run.py --algs all --probs all          # ~25 min on one CPU core (resumable per problem)
python run_sensitivity.py                      # ~5 min
python run_rs.py                               # ~1 h (resumable)
python analyze.py && python verify_benchmarks.py && python flowchart.py
cd ../paper && python refs.py && node make_paper.js      # needs Node + the docx package
```

Run scripts from inside their folders (relative paths). `results/raw*.pkl` already contain the results used in the paper.

## References

`paper/refs.bib` (BibTeX) and `paper/refs.ris` (EndNote / Zotero / Mendeley). Entries marked `TO COMPLETE`
could not be verified and must be completed from the publisher page.

## Limitations

AMO was implemented from its description (not the original code); official CEC suites were not run; only three engineering
problems; no 2020-2022 competitor; literature review based on titles/summaries. See the paper.

## AI assistance

The code and the paper draft were developed with an AI assistant (Claude, Anthropic); experiments were run and results verified by the author.
Edit this section to match your course rules.

## License

MIT (see `LICENSE`).

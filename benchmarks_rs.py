"""CEC-style shifted/rotated benchmark suite built for this study (own random shift vectors and rotation matrices).
NOT the official CEC data: for the official CEC2014/2017/2022 suites use experiments/run_cec_opfunu.py on a machine with `opfunu`.
Formulas follow the CEC2017 simple functions; search range [-100, 100]^D, optimum value 0."""
import numpy as np

NAMES = {"RS1": "Bent Cigar", "RS2": "Zakharov", "RS3": "Rosenbrock", "RS4": "Rastrigin",
         "RS5": "Ackley", "RS6": "Griewank", "RS7": "Levy", "RS8": "Schwefel"}


def make_rs(name, D):
    k = int(name[2:])
    rng = np.random.default_rng(777 + 100 * k + D)
    o = rng.uniform(-80, 80, D)
    M = np.linalg.qr(rng.standard_normal((D, D)))[0]
    i = np.arange(1, D + 1)

    def rot(X): return (X - o) @ M.T

    if name == "RS1":
        def f(X): z = rot(X); return z[:, 0] ** 2 + 1e6 * np.sum(z[:, 1:] ** 2, 1)
    elif name == "RS2":
        def f(X): z = rot(X); s = np.sum(0.5 * i * z, 1); return np.sum(z ** 2, 1) + s ** 2 + s ** 4
    elif name == "RS3":
        def f(X): z = 2.048 * rot(X) / 100 + 1; return np.sum(100 * (z[:, :-1] ** 2 - z[:, 1:]) ** 2 + (z[:, :-1] - 1) ** 2, 1)
    elif name == "RS4":
        def f(X): z = 5.12 * rot(X) / 100; return np.sum(z ** 2 - 10 * np.cos(2 * np.pi * z) + 10, 1)
    elif name == "RS5":
        def f(X):
            z = rot(X)
            return -20 * np.exp(-0.2 * np.sqrt(np.mean(z ** 2, 1))) - np.exp(np.mean(np.cos(2 * np.pi * z), 1)) + 20 + np.e
    elif name == "RS6":
        def f(X): z = 600 * rot(X) / 100; return np.sum(z ** 2, 1) / 4000 - np.prod(np.cos(z / np.sqrt(i)), 1) + 1
    elif name == "RS7":
        def f(X):
            w = 1 + rot(X) / 4
            return (np.sin(np.pi * w[:, 0]) ** 2 + np.sum((w[:, :-1] - 1) ** 2 * (1 + 10 * np.sin(np.pi * w[:, :-1] + 1) ** 2), 1)
                    + (w[:, -1] - 1) ** 2 * (1 + np.sin(2 * np.pi * w[:, -1]) ** 2))
    elif name == "RS8":
        def f(X):
            z = 10 * (X - o) + 420.9687462275036
            m = np.mod(np.abs(z), 500)
            g = np.where(np.abs(z) <= 500, z * np.sin(np.sqrt(np.abs(z))),
                         np.sign(z) * (500 - m) * np.sin(np.sqrt(np.abs(500 - m))) - (z - 500 * np.sign(z)) ** 2 / (10000 * D))
            return 418.9828872724338 * D - np.sum(g, 1)
    else:
        raise ValueError(name)
    f.opt_x = o
    return f

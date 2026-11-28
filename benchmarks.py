"""Classic scalable benchmark functions F1-F13 (Yao et al., 1999), D=30."""
import numpy as np

def f1(x): return np.sum(x**2, axis=1)
def f2(x): a = np.abs(x); return a.sum(1) + a.prod(1)
def f3(x): return np.sum(np.cumsum(x, axis=1)**2, axis=1)
def f4(x): return np.max(np.abs(x), axis=1)
def f5(x): return np.sum(100*(x[:, 1:]-x[:, :-1]**2)**2 + (x[:, :-1]-1)**2, axis=1)
def f6(x): return np.sum(np.floor(x+0.5)**2, axis=1)
def f7(x):
    i = np.arange(1, x.shape[1]+1)
    return np.sum(i*x**4, axis=1) + np.random.rand(x.shape[0])
def f8(x): return np.sum(-x*np.sin(np.sqrt(np.abs(x))), axis=1)
def f9(x): return np.sum(x**2 - 10*np.cos(2*np.pi*x) + 10, axis=1)
def f10(x):
    d = x.shape[1]
    return (-20*np.exp(-0.2*np.sqrt(np.sum(x**2, 1)/d))
            - np.exp(np.sum(np.cos(2*np.pi*x), 1)/d) + 20 + np.e)
def f11(x):
    i = np.sqrt(np.arange(1, x.shape[1]+1))
    return np.sum(x**2, 1)/4000 - np.prod(np.cos(x/i), 1) + 1
def _u(x, a, k, m): return k*((x-a)**m)*(x > a) + k*((-x-a)**m)*(x < -a)
def f12(x):
    d = x.shape[1]; y = 1 + (x+1)/4
    t = (10*np.sin(np.pi*y[:, 0])**2
         + np.sum((y[:, :-1]-1)**2*(1+10*np.sin(np.pi*y[:, 1:])**2), 1)
         + (y[:, -1]-1)**2)
    return np.pi/d*t + np.sum(_u(x, 10, 100, 4), 1)
def f13(x):
    t = (np.sin(3*np.pi*x[:, 0])**2
         + np.sum((x[:, :-1]-1)**2*(1+np.sin(3*np.pi*x[:, 1:])**2), 1)
         + (x[:, -1]-1)**2*(1+np.sin(2*np.pi*x[:, -1])**2))
    return 0.1*t + np.sum(_u(x, 5, 100, 4), 1)

# name: (function, lb, ub, known optimum, type: UM unimodal / MM multimodal)
BENCH = {
    "F1": (f1, -100, 100, 0, "UM"), "F2": (f2, -10, 10, 0, "UM"),
    "F3": (f3, -100, 100, 0, "UM"), "F4": (f4, -100, 100, 0, "UM"),
    "F5": (f5, -30, 30, 0, "UM"), "F6": (f6, -100, 100, 0, "UM"),
    "F7": (f7, -1.28, 1.28, 0, "UM"), "F8": (f8, -500, 500, -418.9829*30, "MM"),
    "F9": (f9, -5.12, 5.12, 0, "MM"), "F10": (f10, -32, 32, 0, "MM"),
    "F11": (f11, -600, 600, 0, "MM"), "F12": (f12, -50, 50, 0, "MM"),
    "F13": (f13, -50, 50, 0, "MM"),
}

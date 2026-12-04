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


# ---------- F14-F23: fixed-dimension multimodal functions (Yao et al., 1999) ----------
_A14 = np.array([[-32, -16, 0, 16, 32] * 5, sum(([v] * 5 for v in (-32, -16, 0, 16, 32)), [])], float)
def f14(x):
    j = np.arange(1, 26)
    d = np.sum((x[:, :, None] - _A14[None, :, :]) ** 6, axis=1)
    return 1.0 / (1.0 / 500 + np.sum(1.0 / (j[None, :] + d), axis=1))
_A15 = np.array([.1957, .1947, .1735, .16, .0844, .0627, .0456, .0342, .0323, .0235, .0246])
_B15 = 1.0 / np.array([.25, .5, 1, 2, 4, 6, 8, 10, 12, 14, 16])
def f15(x):
    num = x[:, [0]] * (_B15**2 + _B15 * x[:, [1]])
    return np.sum((_A15 - num / (_B15**2 + _B15 * x[:, [2]] + x[:, [3]])) ** 2, axis=1)
def f16(x):
    a, b = x[:, 0], x[:, 1]
    return 4*a**2 - 2.1*a**4 + a**6/3 + a*b - 4*b**2 + 4*b**4
def f17(x):
    a, b = x[:, 0], x[:, 1]
    return (b - 5.1/(4*np.pi**2)*a**2 + 5/np.pi*a - 6)**2 + 10*(1 - 1/(8*np.pi))*np.cos(a) + 10
def f18(x):
    a, b = x[:, 0], x[:, 1]
    t1 = 1 + (a+b+1)**2*(19 - 14*a + 3*a**2 - 14*b + 6*a*b + 3*b**2)
    t2 = 30 + (2*a-3*b)**2*(18 - 32*a + 12*a**2 + 48*b - 36*a*b + 27*b**2)
    return t1*t2
_C19 = np.array([1, 1.2, 3, 3.2])
_A19 = np.array([[3, 10, 30], [.1, 10, 35], [3, 10, 30], [.1, 10, 35]])
_P19 = np.array([[.3689, .1170, .2673], [.4699, .4387, .7470], [.1091, .8732, .5547], [.03815, .5743, .8828]])
_A20 = np.array([[10, 3, 17, 3.5, 1.7, 8], [.05, 10, 17, .1, 8, 14], [3, 3.5, 1.7, 10, 17, 8], [17, 8, .05, 10, .1, 14]])
_P20 = np.array([[.1312, .1696, .5569, .0124, .8283, .5886], [.2329, .4135, .8307, .3736, .1004, .9991],
                 [.2348, .1451, .3522, .2883, .3047, .6650], [.4047, .8828, .8732, .5743, .1091, .0381]])
def _hart(x, A, P): return -np.sum(_C19 * np.exp(-np.sum(A[None] * (x[:, None, :] - P[None]) ** 2, axis=2)), axis=1)
def f19(x): return _hart(x, _A19, _P19)
def f20(x): return _hart(x, _A20, _P20)
_A21 = np.array([[4,4,4,4],[1,1,1,1],[8,8,8,8],[6,6,6,6],[3,7,3,7],[2,9,2,9],[5,5,3,3],[8,1,8,1],[6,2,6,2],[7,3.6,7,3.6]], float)
_C21 = np.array([.1,.2,.2,.4,.4,.6,.3,.7,.5,.5])
def _shekel(x, m):
    d = np.sum((x[:, None, :] - _A21[None, :m, :]) ** 2, axis=2) + _C21[:m]
    return -np.sum(1.0 / d, axis=1)
def f21(x): return _shekel(x, 5)
def f22(x): return _shekel(x, 7)
def f23(x): return _shekel(x, 10)

# ---------- E1-E3: constrained engineering problems (static quadratic penalty) ----------
PEN = 1e8
def _pen(f, g): return f + PEN * np.sum(np.maximum(g, 0) ** 2, axis=1)
def e1_spring_fg(x):
    d, D, N = x[:, 0], x[:, 1], x[:, 2]
    f = (N + 2) * D * d**2
    g = np.stack([1 - D**3*N/(71785*d**4),
                  (4*D**2 - d*D)/(12566*(D*d**3 - d**4)) + 1/(5108*d**2) - 1,
                  1 - 140.45*d/(D**2*N), (D + d)/1.5 - 1], 1)
    return f, g
def e2_pressure_fg(x):
    Ts, Th, R, L = x[:, 0], x[:, 1], x[:, 2], x[:, 3]
    f = 0.6224*Ts*R*L + 1.7781*Th*R**2 + 3.1661*Ts**2*L + 19.84*Ts**2*R
    g = np.stack([-Ts + 0.0193*R, -Th + 0.00954*R,
                  (-np.pi*R**2*L - 4/3*np.pi*R**3 + 1296000), L - 240], 1)
    return f, g
def e3_welded_fg(x):
    h, l, t, b = x[:, 0], x[:, 1], x[:, 2], x[:, 3]
    P, L, E, G, tmax, smax, dmax = 6000., 14., 30e6, 12e6, 13600., 30000., 0.25
    f = 1.10471*h**2*l + 0.04811*t*b*(14 + l)
    t1 = P/(np.sqrt(2)*h*l); M = P*(L + l/2); R = np.sqrt(l**2/4 + ((h + t)/2)**2)
    J = 2*(np.sqrt(2)*h*l*(l**2/12 + ((h + t)/2)**2)); t2 = M*R/J
    tau = np.sqrt(t1**2 + 2*t1*t2*l/(2*R) + t2**2)
    sig = 6*P*L/(b*t**2); dl = 4*P*L**3/(E*t**3*b)
    Pc = 4.013*E*np.sqrt(t**2*b**6/36)/L**2*(1 - t/(2*L)*np.sqrt(E/(4*G)))
    g = np.stack([tau - tmax, sig - smax, h - b, 0.10471*h**2 + 0.04811*t*b*(14 + l) - 5,
                  0.125 - h, dl - dmax, P - Pc], 1)
    return f, g

def e1_spring(x): return _pen(*e1_spring_fg(x))
def e2_pressure(x): return _pen(*e2_pressure_fg(x))
def e3_welded(x): return _pen(*e3_welded_fg(x))
ENG_FG = {"E1": e1_spring_fg, "E2": e2_pressure_fg, "E3": e3_welded_fg}

A = np.array
# name: (function, lb, ub, dim, known optimum, group)
BENCH = {
    "F1": (f1, -100, 100, 30, 0, "UM"), "F2": (f2, -10, 10, 30, 0, "UM"),
    "F3": (f3, -100, 100, 30, 0, "UM"), "F4": (f4, -100, 100, 30, 0, "UM"),
    "F5": (f5, -30, 30, 30, 0, "UM"), "F6": (f6, -100, 100, 30, 0, "UM"),
    "F7": (f7, -1.28, 1.28, 30, 0, "UM"), "F8": (f8, -500, 500, 30, -418.9829*30, "MM"),
    "F9": (f9, -5.12, 5.12, 30, 0, "MM"), "F10": (f10, -32, 32, 30, 0, "MM"),
    "F11": (f11, -600, 600, 30, 0, "MM"), "F12": (f12, -50, 50, 30, 0, "MM"),
    "F13": (f13, -50, 50, 30, 0, "MM"),
    "F14": (f14, -65.536, 65.536, 2, 0.998004, "FD"), "F15": (f15, -5, 5, 4, 3.0749e-4, "FD"),
    "F16": (f16, -5, 5, 2, -1.0316285, "FD"), "F17": (f17, A([-5, 0]), A([10, 15]), 2, 0.397887, "FD"),
    "F18": (f18, -2, 2, 2, 3, "FD"), "F19": (f19, 0, 1, 3, -3.86278, "FD"), "F20": (f20, 0, 1, 6, -3.32237, "FD"),
    "F21": (f21, 0, 10, 4, -10.1532, "FD"), "F22": (f22, 0, 10, 4, -10.4029, "FD"), "F23": (f23, 0, 10, 4, -10.5364, "FD"),
    "E1": (e1_spring, A([.05, .25, 2]), A([2, 1.3, 15]), 3, 0.012665, "ENG"),
    "E2": (e2_pressure, A([.0625, .0625, 10, 10]), A([6.1875, 6.1875, 200, 200]), 4, 5885.33, "ENG"),
    "E3": (e3_welded, A([.1, .1, .1, .1]), A([2, 10, 10, 2]), 4, 1.724852, "ENG"),
}

"""Pré-calcule les circonvolutions du cerveau 3D par réaction-diffusion (Gray-Scott, motif en labyrinthe)
sur la surface de chaque hémisphère. Sortie : js/hero3d-folds.js (une valeur 0-255 par point d'une sphère
de Fibonacci ; la bannière 3D retrouve les points à partir de la même formule)."""
import numpy as np, base64, sys, time
from scipy.spatial import cKDTree
from scipy import sparse
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40000
ITERS = int(sys.argv[2]) if len(sys.argv) > 2 else 12000
def fib(n):
    i = np.arange(n, dtype=np.float64)
    y = 1 - 2 * (i + 0.5) / n; r = np.sqrt(1 - y * y); ph = i * (np.pi * (3 - np.sqrt(5)))
    return np.stack([np.cos(ph) * r, y, np.sin(ph) * r], 1)
def sm(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
g = lambda v, w: np.exp(-(v * v) / (w * w))
def shape(P):
    ux, uy, uz = P.T
    lat = sm(-0.3, 1, ux)
    X0 = ux * (0.52 + 0.33 * (1 - sm(-0.6, 0.2, ux)))
    X = 0.5 * (X0 - 0.47 + np.sqrt((X0 + 0.47) ** 2 + 0.01))
    X = X * (1 + 0.12 * lat * np.maximum(-uy, 0))
    Y = uy * 0.72 * np.where(uy > 0, 1 - 0.32 * lat * uy, 1); Z = uz * 0.98
    Y = Y + 0.1 * g(uz + 0.15, 0.7) * np.maximum(uy, 0)
    Z = Z + 0.06 * g(uy - 0.1, 0.6) * np.maximum(uz, 0)
    Y = Y - np.where(uz < -0.4, 0.12 * (-uz - 0.4) * np.where(uy > 0, 0.4, 1), 0)
    tem = g(uz - 0.12, 0.42) * lat; fl = -0.26 - 0.2 * tem
    Y = np.where(Y < fl, fl + (Y - fl) * 0.28, Y)
    X = X + 0.06 * tem * g(uy + 0.5, 0.4)
    return np.stack([X, Y, Z], 1)
def laplacian(Q, k=7):
    d, j = cKDTree(Q).query(Q, k)
    d, j = d[:, 1:], j[:, 1:]
    h0 = np.median(d[:, 0:6])
    w = (4 / 6) * (h0 / np.maximum(d, 0.7 * h0)) ** 2
    n = len(Q); rows = np.repeat(np.arange(n), k - 1)
    W = sparse.csr_matrix((w.ravel(), (rows, j.ravel())), shape=(n, n)); W = (W + W.T) * 0.5
    return W - sparse.diags(np.asarray(W.sum(1)).ravel()), h0
def gray_scott(L, seed, iters, F=0.029, K=0.057, Du=0.16, Dv=0.08, dt=0.55):
    rng = np.random.default_rng(seed); n = L.shape[0]
    u = np.ones(n); v = np.zeros(n)
    s = rng.random(n) < 0.1; u[s] = 0.5; v[s] = 0.25 + 0.05 * rng.random(s.sum())
    for it in range(iters):
        uvv = u * v * v
        u += dt * (Du * (L @ u) - uvv + F * (1 - u))
        v += dt * (Dv * (L @ v) + uvv - (F + K) * v)
    return v
P = fib(N); Q = shape(P)
L, h0 = laplacian(Q)
print("h0", h0, "nnz", L.nnz)
out = {}
for name, seed in [("R", 3), ("L", 8)]:
    t = time.time()
    while True:   # certains tirages s'éteignent : on recommence avec une autre graine
        v = gray_scott(L, seed, ITERS)
        if v.std() > 0.05: break
        print(name, "graine", seed, "éteinte"); seed += 101
    for _ in range(2): v = v + 0.25 * (L @ v)          # léger lissage
    lo, hi = np.percentile(v, [2, 98]); q = np.clip((v - lo) / (hi - lo), 0, 1)
    out[name] = np.round(q * 255).astype(np.uint8)
    print(name, "done", round(time.time() - t, 1), "s", "frac>0.5", (q > 0.5).mean())

js = ("/* Circonvolutions du cerveau 3D, pré-calculées par réaction-diffusion (scripts/brain_rd.py). */\n"
      f"window.BRAIN_FOLDS = {{ n: {N}, R: \"{base64.b64encode(out['R'].tobytes()).decode()}\", L: \"{base64.b64encode(out['L'].tobytes()).decode()}\" }};\n")
open(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", "js", "hero3d-folds.js"), "w").write(js)
print("ok", len(js))

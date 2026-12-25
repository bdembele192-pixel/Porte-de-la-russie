/* QUANTORA · sa voix, calculée sur l'appareil (aucun texte n'est envoyé à un serveur, aucune clé, marche hors ligne).
   Modèle Piper « siwis » (CC BY 4.0), la même voix d'origine que l'introduction et le tutoriel. */
/* global importScripts, ort, FR */
importScripts("voice-fr.js", "../voix/ort.wasm.min.js");
const BASE = new URL("../voix/", self.location.href).href;
// Table des sons du modèle (numéro de chaque symbole)
let ids = null, ses = null, rate = 22050, slow = 1.12;

function encode(p) {
  const o = [1, 0];
  for (const c of p) { const k = ids[c]; if (k !== undefined) o.push(k, 0); }
  o.push(2);
  return BigInt64Array.from(o, BigInt);
}

async function init({ model, wasm, dict, map, rate: r }) {
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = BASE;
  ort.env.wasm.wasmBinary = wasm;
  ids = map; rate = r;
  FR.load(dict);
  ses = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
}

async function say(text) {
  const ph = FR.phonemes(text);
  if (!ph) return new Float32Array(0);
  const x = encode(ph);
  const T = (t, d, s) => new ort.Tensor(t, d, s);
  const out = await ses.run({ input: T("int64", x, [1, x.length]), input_lengths: T("int64", BigInt64Array.of(BigInt(x.length)), [1]), scales: T("float32", Float32Array.of(0.5, slow, 0.6), [3]) });
  const y = Float32Array.from(Object.values(out)[0].data);
  // Même volume d'une phrase à l'autre, débuts et fins sans clic
  let s = 0, m = 0;
  for (const v of y) { s += v * v; const a = Math.abs(v); if (a > m) m = a; }
  const g = Math.min(0.1 / Math.sqrt(s / y.length || 1), 0.92 / (m || 1)), f = Math.min(400, y.length >> 2);
  for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, i / f, (y.length - 1 - i) / f);
  return y;
}

let line = Promise.resolve();
self.onmessage = e => {
  const d = e.data;
  line = line.then(async () => {
    try {
      if (d.init) { await init(d.init); self.postMessage({ id: d.id, ok: true }); }
      else { const pcm = await say(d.text); self.postMessage({ id: d.id, pcm, rate }, [pcm.buffer]); }
    } catch (err) { self.postMessage({ id: d.id, err: String(err && err.message || err) }); }
  });
};

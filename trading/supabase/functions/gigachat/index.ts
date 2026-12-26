// QUANTORA · passage vers GigaChat (Sber), pour l'édition Russie.
// Le navigateur ne peut pas appeler GigaChat directement (pas de CORS, certificat du Минцифры).
// Cette fonction transmet la clé personnelle de la personne et sa question, puis rend la réponse.
// Rien n'est enregistré ni journalisé : ni clé, ni question, ni réponse. Destinations fixes.
const CA = `-----BEGIN CERTIFICATE-----
MIIFwjCCA6qgAwIBAgICEAAwDQYJKoZIhvcNAQELBQAwcDELMAkGA1UEBhMCUlUx
PzA9BgNVBAoMNlRoZSBNaW5pc3RyeSBvZiBEaWdpdGFsIERldmVsb3BtZW50IGFu
ZCBDb21tdW5pY2F0aW9uczEgMB4GA1UEAwwXUnVzc2lhbiBUcnVzdGVkIFJvb3Qg
Q0EwHhcNMjIwMzAxMjEwNDE1WhcNMzIwMjI3MjEwNDE1WjBwMQswCQYDVQQGEwJS
VTE/MD0GA1UECgw2VGhlIE1pbmlzdHJ5IG9mIERpZ2l0YWwgRGV2ZWxvcG1lbnQg
YW5kIENvbW11bmljYXRpb25zMSAwHgYDVQQDDBdSdXNzaWFuIFRydXN0ZWQgUm9v
dCBDQTCCAiIwDQYJKoZIhvcNAQEBBQADggIPADCCAgoCggIBAMfFOZ8pUAL3+r2n
qqE0Zp52selXsKGFYoG0GM5bwz1bSFtCt+AZQMhkWQheI3poZAToYJu69pHLKS6Q
XBiwBC1cvzYmUYKMYZC7jE5YhEU2bSL0mX7NaMxMDmH2/NwuOVRj8OImVa5s1F4U
zn4Kv3PFlDBjjSjXKVY9kmjUBsXQrIHeaqmUIsPIlNWUnimXS0I0abExqkbdrXbX
YwCOXhOO2pDUx3ckmJlCMUGacUTnylyQW2VsJIyIGA8V0xzdaeUXg0VZ6ZmNUr5Y
Ber/EAOLPb8NYpsAhJe2mXjMB/J9HNsoFMBFJ0lLOT/+dQvjbdRZoOT8eqJpWnVD
U+QL/qEZnz57N88OWM3rabJkRNdU/Z7x5SFIM9FrqtN8xewsiBWBI0K6XFuOBOTD
4V08o4TzJ8+Ccq5XlCUW2L48pZNCYuBDfBh7FxkB7qDgGDiaftEkZZfApRg2E+M9
G8wkNKTPLDc4wH0FDTijhgxR3Y4PiS1HL2Zhw7bD3CbslmEGgfnnZojNkJtcLeBH
BLa52/dSwNU4WWLubaYSiAmA9IUMX1/RpfpxOxd4Ykmhz97oFbUaDJFipIggx5sX
ePAlkTdWnv+RWBxlJwMQ25oEHmRguNYf4Zr/Rxr9cS93Y+mdXIZaBEE0KS2iLRqa
OiWBki9IMQU4phqPOBAaG7A+eP8PAgMBAAGjZjBkMB0GA1UdDgQWBBTh0YHlzlpf
BKrS6badZrHF+qwshzAfBgNVHSMEGDAWgBTh0YHlzlpfBKrS6badZrHF+qwshzAS
BgNVHRMBAf8ECDAGAQH/AgEEMA4GA1UdDwEB/wQEAwIBhjANBgkqhkiG9w0BAQsF
AAOCAgEAALIY1wkilt/urfEVM5vKzr6utOeDWCUczmWX/RX4ljpRdgF+5fAIS4vH
tmXkqpSCOVeWUrJV9QvZn6L227ZwuE15cWi8DCDal3Ue90WgAJJZMfTshN4OI8cq
W9E4EG9wglbEtMnObHlms8F3CHmrw3k6KmUkWGoa+/ENmcVl68u/cMRl1JbW2bM+
/3A+SAg2c6iPDlehczKx2oa95QW0SkPPWGuNA/CE8CpyANIhu9XFrj3RQ3EqeRcS
AQQod1RNuHpfETLU/A2gMmvn/w/sx7TB3W5BPs6rprOA37tutPq9u6FTZOcG1Oqj
C/B7yTqgI7rbyvox7DEXoX7rIiEqyNNUguTk/u3SZ4VXE2kmxdmSh3TQvybfbnXV
4JbCZVaqiZraqc7oZMnRoWrXRG3ztbnbes/9qhRGI7PqXqeKJBztxRTEVj8ONs1d
WN5szTwaPIvhkhO3CO5ErU2rVdUr89wKpNXbBODFKRtgxUT70YpmJ46VVaqdAhOZ
D9EUUn4YaeLaS8AjSF/h7UkjOibNc4qVDiPP+rkehFWM66PVnP1Msh93tc+taIfC
EYVMxjh8zNbFuoc7fzvvrFILLe7ifvEIUqSVIC/AzplM/Jxw7buXFeGP1qVCBEHq
391d/9RAfaZ12zkwFsl+IKwE/OZxW8AHa9i1p4GO0YSNuczzEm4=
-----END CERTIFICATE-----`;
const http = Deno.createHttpClient({ caCerts: [CA] });
const OK = ["https://bdembele192-pixel.github.io", "https://raw.githack.com", "http://localhost:8765"];
const AUTH = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth";
const CHAT = "https://gigachat.devices.sberbank.ru/api/v1/chat/completions";
const MAX = 120_000;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  const cors = { "access-control-allow-origin": OK.includes(origin) ? origin : OK[0], "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS", "vary": "origin" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json", "cache-control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return out(405, { error: "method" });
  if (!OK.includes(origin)) return out(403, { error: "origin" });
  const raw = await req.text();
  if (raw.length > MAX) return out(413, { error: "size" });
  let b: { key?: unknown; messages?: unknown };
  try { b = JSON.parse(raw); } catch { return out(400, { error: "json" }); }
  const key = typeof b.key === "string" ? b.key.trim() : "";
  if (!/^[A-Za-z0-9+/=_-]{20,400}$/.test(key)) return out(401, { error: "key" });
  if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 30) return out(400, { error: "messages" });
  const messages = b.messages.map((m) => ({ role: ["system", "user", "assistant"].includes(m?.role) ? m.role : "user", content: String(m?.content ?? "") }));
  const signal = AbortSignal.timeout(80_000);
  try {
    const t = await fetch(AUTH, {
      method: "POST", client: http, signal,
      headers: { authorization: "Basic " + key, RqUID: crypto.randomUUID(), "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: "scope=GIGACHAT_API_PERS",
    } as RequestInit);
    const tok = await t.json().catch(() => ({}));
    if (!t.ok || !tok.access_token) return out(t.status === 400 || t.status === 403 ? 401 : t.ok ? 502 : t.status, { error: "auth" });
    const r = await fetch(CHAT, {
      method: "POST", client: http, signal,
      headers: { authorization: "Bearer " + tok.access_token, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ model: "GigaChat", messages, max_tokens: 2000 }),
    } as RequestInit);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return out(r.status, { error: "chat" });
    return out(200, { text: String(d?.choices?.[0]?.message?.content ?? "") });
  } catch (_e) {
    return out(504, { error: "unreachable" });
  }
});

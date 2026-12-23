// POST /functions/v1/payment-webhook?provider=stripe|cinetpay
// Notifications des prestataires de paiement. Rien n'est cru sur parole :
//   · Stripe : signature HMAC de l'en-tête Stripe-Signature vérifiée avec STRIPE_WEBHOOK_SECRET ;
//   · PayDunya et CinetPay : le paiement est revérifié en interrogeant directement leur API.
// L'abonnement n'est prolongé que si le montant et la devise correspondent au paiement enregistré.
import { admin, APP_URL, cinetpayReady, cors, env, hmacHex, json, markFailed, markPaid, paydunya, paydunyaReady, safeEq } from "../_shared/pay.ts";

const uuid = (s: string) => s.length === 32 ? `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}` : s;

function cinetTid(raw: string) {
  const f = new URLSearchParams(raw);
  let tid = f.get("cpm_trans_id") || f.get("transaction_id");
  if (!tid) { try { const j = JSON.parse(raw); tid = j.cpm_trans_id || j.transaction_id; } catch { /* corps vide */ } }
  return tid && /^[a-f0-9]{32}$/.test(tid) ? tid : null;
}
// Vérification auprès de l'API CinetPay (la notification elle-même n'est pas crue)
async function verifyCinetpay(tid: string) {
  const r = await fetch("https://api-checkout.cinetpay.com/v2/payment/check", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ apikey: env("CINETPAY_APIKEY"), site_id: env("CINETPAY_SITE_ID"), transaction_id: tid })
  });
  const d = await r.json();
  const st = d.data?.status;
  if (d.code === "00" && st === "ACCEPTED") {
    const res = await markPaid(uuid(tid), { amount: Number(d.data.amount), currency: d.data.currency, ref: tid, details: { method: d.data.payment_method } });
    if (!res.ok) console.error("cinetpay", res.why);
    return res.ok;
  }
  if (st === "REFUSED" || st === "CANCELED") await markFailed(uuid(tid), st === "CANCELED" ? "canceled" : "failed");
  return false;
}

// PayDunya : la notification donne seulement le jeton de la facture ; l'état et le montant sont relus chez eux
const tokenOk = (t: unknown): t is string => typeof t === "string" && /^[\w-]{4,80}$/.test(t);
function paydunyaToken(raw: string) {
  try { const j = JSON.parse(raw); const t = j.data?.invoice?.token ?? j.invoice?.token ?? j.token; if (tokenOk(t)) return t; } catch { /* formulaire */ }
  const f = new URLSearchParams(raw);
  const t = f.get("data[invoice][token]") ?? f.get("token");
  return tokenOk(t) ? t : null;
}
async function verifyPaydunya(token: string) {
  const { data: pay } = await admin().from("payments").select("*").eq("provider", "paydunya").eq("provider_ref", token).maybeSingle();
  if (!pay) return false;
  if (pay.status === "paid") return true;
  const d = await paydunya("/checkout-invoice/confirm/" + encodeURIComponent(token));
  if (d.response_code !== "00") return false;
  if (d.status === "completed") {
    // La facture confirmée doit bien être celle de CE paiement, au bon montant
    if (d.custom_data?.payment_id !== pay.id || !(Number(d.invoice?.total_amount) > 0)) { console.error("paydunya", "facture différente"); return false; }
    const res = await markPaid(pay.id, { amount: Number(d.invoice.total_amount), currency: "XOF", ref: token, details: { method: d.customer?.payment_method ?? null } });
    if (!res.ok) console.error("paydunya", res.why);
    return res.ok;
  }
  if (d.status === "cancelled" || d.status === "canceled" || d.status === "failed") await markFailed(pay.id, d.status === "failed" ? "failed" : "canceled");
  return false;
}

Deno.serve(async (req) => {
  const u = new URL(req.url), sub = u.pathname.split("/").pop();
  const provider = sub === "paydunya" || sub === "paydunya-retour" ? "paydunya" : u.searchParams.get("provider");

  // Moyens de paiement automatiques réellement configurés sur le serveur : l'app les affiche d'elle-même
  if (provider === "methodes") {
    const h = cors(req);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    return json({ methods: [paydunyaReady() && "paydunya", cinetpayReady() && "cinetpay"].filter(Boolean) }, 200, h);
  }
  // L'app demande où en est SON paiement (retour du client, ou notification du prestataire perdue)
  if (provider === "etat") {
    const h = cors(req);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    try {
      const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
      const db = admin();
      const { data: { user } } = token ? await db.auth.getUser(token) : { data: { user: null } };
      if (!user) return json({ error: "Connecte-toi." }, 401, h);
      const { payment_id } = await req.json().catch(() => ({}));
      if (typeof payment_id !== "string" || !/^[0-9a-f-]{36}$/.test(payment_id)) return json({ error: "Paiement introuvable." }, 404, h);
      const read = async () => (await db.from("payments").select("*").eq("id", payment_id).maybeSingle()).data;
      let pay = await read();
      if (!pay || pay.user_id !== user.id) return json({ error: "Paiement introuvable." }, 404, h);
      if (pay.status === "pending" && pay.provider_ref) {
        if (pay.provider === "paydunya") await verifyPaydunya(pay.provider_ref);
        if (pay.provider === "cinetpay") await verifyCinetpay(pay.provider_ref);
        pay = await read();
      }
      return json({ status: pay!.status }, 200, h);
    } catch (e) { console.error(e); return json({ error: "Vérification impossible pour le moment." }, 502, h); }
  }
  if (sub === "paydunya-retour") {
    let ok = false;
    const t = u.searchParams.get("token");
    try { if (tokenOk(t)) ok = await verifyPaydunya(t); } catch (e) { console.error(e); }
    return new Response(null, { status: 303, headers: { location: APP_URL() + "#/abonnement/" + (ok ? "ok" : "retour") } });
  }
  // Retour du client après paiement (CinetPay le renvoie en POST, impossible sur une page GitHub Pages) :
  // on vérifie le paiement puis on redirige vers l'app.
  if (u.searchParams.get("return") === "1") {
    let ok = false;
    try { const tid = cinetTid(req.method === "POST" ? await req.text() : u.search.slice(1)); if (provider === "cinetpay" && tid) ok = await verifyCinetpay(tid); } catch (e) { console.error(e); }
    return new Response(null, { status: 303, headers: { location: APP_URL() + "#/abonnement/" + (ok ? "ok" : "retour") } });
  }
  // Paiement simulé (mode test) : l'utilisateur connecté confirme ou refuse SON paiement « test » en attente.
  // Actif seulement si TEST_PAYMENTS=1 ; aucun argent ne circule, le paiement est marqué provider = 'test'.
  if (provider === "test") {
    const h = cors(req);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    if (env("TEST_PAYMENTS") !== "1") return json({ error: "Le paiement de test est désactivé." }, 403, h);
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const db = admin();
    const { data: { user } } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!user) return json({ error: "Connecte-toi." }, 401, h);
    const { payment_id, result } = await req.json().catch(() => ({}));
    const { data: pay } = await db.from("payments").select("*").eq("id", payment_id).maybeSingle();
    if (!pay || pay.user_id !== user.id || pay.provider !== "test") return json({ error: "Paiement introuvable." }, 404, h);
    if (result === "ok") {
      const r = await markPaid(pay.id, { amount: Number(pay.amount), currency: pay.currency, ref: pay.provider_ref, details: { simulation: true } });
      return json(r.ok ? { ok: true } : { error: r.why }, r.ok ? 200 : 409, h);
    }
    await markFailed(pay.id, "canceled", { simulation: true });
    return json({ ok: true, canceled: true }, 200, h);
  }
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405);
  const raw = await req.text();
  try {
    if (provider === "stripe") {
      const sig = req.headers.get("stripe-signature") || "", secret = env("STRIPE_WEBHOOK_SECRET");
      const parts = Object.fromEntries(sig.split(",").map(p => p.split("=")).filter(p => p.length === 2)) as Record<string, string>;
      const t = Number(parts.t);
      if (!secret || !t || Math.abs(Date.now() / 1000 - t) > 300) return json({ error: "signature" }, 400);
      const expected = await hmacHex(secret, `${parts.t}.${raw}`);
      const v1s = sig.split(",").filter(p => p.startsWith("v1=")).map(p => p.slice(3));
      if (!v1s.some(v => safeEq(v, expected))) return json({ error: "signature" }, 400);
      const ev = JSON.parse(raw);
      const s = ev.data?.object || {};
      const id = s.metadata?.payment_id || s.client_reference_id;
      if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.async_payment_succeeded") {
        if (s.payment_status === "paid" && id) {
          const r = await markPaid(id, { amount: (s.amount_total || 0) / 100, currency: s.currency, ref: s.id, details: { session: s.id } });
          if (!r.ok) console.error("stripe", r.why);
        }
      } else if ((ev.type === "checkout.session.expired" || ev.type === "checkout.session.async_payment_failed") && id) {
        await markFailed(id, ev.type.endsWith("expired") ? "canceled" : "failed");
      }
      return json({ received: true });
    }

    if (provider === "paydunya") {
      const t = paydunyaToken(raw);
      if (!t) return json({ error: "facture" }, 400);
      await verifyPaydunya(t);
      return json({ received: true });
    }

    if (provider === "cinetpay") {
      const tid = cinetTid(raw);
      if (!tid) return json({ error: "transaction" }, 400);
      await verifyCinetpay(tid);
      return json({ received: true });
    }

    return json({ error: "prestataire inconnu" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "erreur" }, 500);
  }
});

// Appelé seulement quand l'adresse ne correspond à aucun fichier : dossier → index.html, sinon page introuvable.
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if ((req.method === "GET" || req.method === "HEAD") && u.pathname.endsWith("/")) {
      u.pathname += "index.html";
      const r = await env.ASSETS.fetch(new Request(u, req));
      if (r.status !== 404) return r;
    }
    return new Response("Page introuvable", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-content-type-options": "nosniff" } });
  }
};

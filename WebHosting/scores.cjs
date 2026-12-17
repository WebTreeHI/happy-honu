const { createHmac } = require("node:crypto");
const { verifyMessage } = require("viem");
const { neon } = require("@neondatabase/serverless");
const message = require("./score-message.cjs");

// A reported personal best is never authorization to mint.
async function scores(body, host, env = process.env, connect = neon) {
  const { address, signature, expires, score } = body || {};
  const now = Date.now();
  if (!/^0x[\da-f]{40}$/.test(address) || !/^0x[\da-f]{130}$/i.test(signature) ||
      !Number.isSafeInteger(expires) || expires <= now || expires > now + 3660000 ||
      (score !== undefined && (!Number.isInteger(score) || score < 0 || score > 2147483647)))
    return [400];
  if (!env.DATABASE_URL || !(env.SCORE_SECRET?.length >= 32)) return [503];
  try {
    if (!await verifyMessage({ address, signature, message: message(host, address, expires) }))
      return [401];
  } catch { return [401]; }
  const id = createHmac("sha256", env.SCORE_SECRET).update(address).digest("hex");
  const sql = connect(env.DATABASE_URL);
  const [row] = score === undefined
    ? await sql`SELECT best_score FROM public.player_scores WHERE player_id = ${id}`
    : await sql`INSERT INTO public.player_scores AS p (player_id, best_score, achieved_at)
        VALUES (${id}, ${score}, CASE WHEN ${score}::integer >= 10 THEN now() END)
        ON CONFLICT (player_id) DO UPDATE SET
          best_score = greatest(p.best_score, excluded.best_score),
          achieved_at = coalesce(p.achieved_at, excluded.achieved_at)
        RETURNING best_score`;
  return [200, row?.best_score ?? 0];
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  const host = req.headers.host;
  if (req.method !== "POST" || req.headers.origin !== "https://" + host ||
      req.headers["content-type"] !== "application/json") return res.writeHead(403).end();
  let body;
  try {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 1024) return res.writeHead(413).end();
    }
    body = JSON.parse(raw);
  } catch { return res.writeHead(400).end(); }
  try {
    const [status, best] = await scores(body, host);
    res.writeHead(status).end(JSON.stringify({ best }));
  } catch { res.writeHead(503).end(); }
}
module.exports = handler;
module.exports.scores = scores;

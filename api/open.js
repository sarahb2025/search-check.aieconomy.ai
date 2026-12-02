// Email open pixel for AI Search Check outreach.
// Served at /o/<slug>.gif?e=<email>&n=<first name> (see the rewrite in vercel.json).
// Returns a 1x1 transparent GIF and tells GHL the email was opened (action "email-open").
// It never touches the check pages. If anything fails, the image is still returned.

const HOOK = "https://services.leadconnectorhq.com/hooks/0G1q3az6pgxch6abG2iE/webhook-trigger/2c30da22-00b4-4f6f-82ce-c088a7e6da77";
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
const SLUG = /^[a-z0-9-]{1,80}$/;
const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/;

module.exports = async function handler(req, res) {
  const q = req.query || {};
  const slug = String(q.slug || "").toLowerCase();
  const email = String(q.e || "").trim();
  const name = String(q.n || "").trim().slice(0, 60);

  if (SLUG.test(slug) && EMAIL.test(email)) {
    try {
      await fetch(HOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          name: name,
          slug: slug,
          action: "email-open",
          page: "https://check.aieconomy.ai/" + slug + "/",
        }),
        signal: AbortSignal.timeout(3000),
      });
    } catch (err) {
      // Never block the image on a webhook problem.
    }
  }

  res.setHeader("Content-Type", "image/gif");
  res.setHeader("Content-Length", GIF.length);
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.statusCode = 200;
  res.end(GIF);
};

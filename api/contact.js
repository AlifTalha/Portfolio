const { deliverContact } = require("../server/mail");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    await deliverContact(body);
    res.status(200).json({ ok: true });
  } catch (error) {
    const status = error instanceof SyntaxError ? 400 : error.status || 502;
    const message = error instanceof SyntaxError ? "Invalid request." : error.message;
    res.status(status).json({ error: message || "Failed to send message." });
  }
};

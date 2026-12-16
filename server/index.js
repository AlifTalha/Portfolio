const http = require("http");
const path = require("path");
const { deliverContact } = require("./mail");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const PORT = Number(process.env.CONTACT_PORT) || 3001;
const recentSends = new Map();

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 20000) {
        reject(new Error("Message is too long."));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const stamps = (recentSends.get(ip) || []).filter((time) => now - time < windowMs);
  if (stamps.length >= 5) {
    recentSends.set(ip, stamps);
    return true;
  }
  stamps.push(now);
  recentSends.set(ip, stamps);
  return false;
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "POST" || req.url.split("?")[0] !== "/api/contact") {
    sendJson(res, 404, { error: "Not found." });
    return;
  }

  const ip = req.socket.remoteAddress || "unknown";
  if (isRateLimited(ip)) {
    sendJson(res, 429, { error: "Too many messages. Please try again in a few minutes." });
    return;
  }

  try {
    const raw = await readBody(req);
    const body = JSON.parse(raw || "{}");
    await deliverContact(body);
    sendJson(res, 200, { ok: true });
  } catch (error) {
    const status = error instanceof SyntaxError ? 400 : error.status || 502;
    const message = error instanceof SyntaxError ? "Invalid request." : error.message;
    sendJson(res, status, { error: message || "Failed to send message." });
  }
});

server.listen(PORT, () => {
  console.log(`Contact API listening on http://127.0.0.1:${PORT}`);
});

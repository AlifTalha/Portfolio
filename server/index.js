const http = require("http");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const PORT = Number(process.env.CONTACT_PORT) || 3001;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM = "Alif Talha <reports@mail.aliftalha.xyz>";
const OWNER = "hossainalif696@gmail.com";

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

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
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

async function sendWithResend(payload) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.message || data.error || "Resend could not send the email.";
    throw new Error(typeof detail === "string" ? detail : "Resend could not send the email.");
  }
  return data;
}

async function sendWelcomeEmail({ name, email }) {
  const safeName = escapeHtml(name);

  await sendWithResend({
    from: FROM,
    to: [email],
    subject: `Welcome, ${name}`,
    html: `<p>Hi ${safeName},</p><p>Thanks for reaching out through my portfolio. I received your message and will get back to you soon.</p><p>Alif Hossain Talha</p>`,
    text: `Hi ${name},\n\nThanks for reaching out through my portfolio. I received your message and will get back to you soon.\n\nAlif Hossain Talha`,
  });
}

async function sendOwnerNotice({ name, email, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  await sendWithResend({
    from: FROM,
    to: [OWNER],
    reply_to: email,
    subject: `Portfolio contact from ${name}`,
    html: `<p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "POST" || req.url.split("?")[0] !== "/api/contact") {
    sendJson(res, 404, { error: "Not found." });
    return;
  }

  if (!RESEND_API_KEY) {
    sendJson(res, 500, { error: "Email service is not configured." });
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
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !message) {
      sendJson(res, 400, { error: "Please fill in all fields." });
      return;
    }
    if (name.length > 100 || message.length > 5000 || !isValidEmail(email)) {
      sendJson(res, 400, { error: "Please enter a valid name, email, and message." });
      return;
    }

    await sendWelcomeEmail({ name, email });
    await sendOwnerNotice({ name, email, message });
    sendJson(res, 200, { ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) {
      sendJson(res, 400, { error: "Invalid request." });
      return;
    }
    sendJson(res, 502, { error: error.message || "Failed to send message." });
  }
});

server.listen(PORT, () => {
  console.log(`Contact API listening on http://127.0.0.1:${PORT}`);
});

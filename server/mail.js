const FROM = "Alif Talha <reports@mail.aliftalha.xyz>";
const OWNER = "hossainalif696@gmail.com";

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

function fail(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function sendWithResend(payload) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.message || data.error || "Resend could not send the email.";
    throw fail(typeof detail === "string" ? detail : "Resend could not send the email.", 502);
  }
}

async function deliverContact({ name, email, message }) {
  if (!process.env.RESEND_API_KEY) {
    throw fail("Email service is not configured.", 500);
  }

  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanMessage = String(message || "").trim();

  if (!cleanName || !cleanEmail || !cleanMessage) {
    throw fail("Please fill in all fields.", 400);
  }
  if (cleanName.length > 100 || cleanMessage.length > 5000 || !isValidEmail(cleanEmail)) {
    throw fail("Please enter a valid name, email, and message.", 400);
  }

  const safeName = escapeHtml(cleanName);
  const safeEmail = escapeHtml(cleanEmail);
  const safeMessage = escapeHtml(cleanMessage).replace(/\n/g, "<br>");

  await sendWithResend({
    from: FROM,
    to: [cleanEmail],
    subject: `Welcome, ${cleanName}`,
    html: `<p>Hi ${safeName},</p><p>Thanks for reaching out through my portfolio. I received your message and will get back to you soon.</p><p>Alif Hossain Talha</p>`,
    text: `Hi ${cleanName},\n\nThanks for reaching out through my portfolio. I received your message and will get back to you soon.\n\nAlif Hossain Talha`,
  });

  await sendWithResend({
    from: FROM,
    to: [OWNER],
    reply_to: cleanEmail,
    subject: `Portfolio contact from ${cleanName}`,
    html: `<p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> ${safeEmail}</p><p><strong>Message:</strong><br>${safeMessage}</p>`,
    text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
  });
}

module.exports = { deliverContact };

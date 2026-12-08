import { CONTACT_EMAIL, SITE_URL } from "./config";
import { unsubscribeUrl } from "./unsubscribe";

// Mail skickas via Resend (resend.com). Utan RESEND_API_KEY i Vercel skickas
// inget – anmälan sparas ändå. Avsändaren måste vara en domän som är
// verifierad i Resend; ändra med RESEND_FROM.

const DEFAULT_FROM = `Collaktiv <${CONTACT_EMAIL}>`;

interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

async function send(mail: Mail) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.info("[mail] RESEND_API_KEY saknas – inget mail skickat.");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM?.trim() || DEFAULT_FROM,
      reply_to: CONTACT_EMAIL,
      ...mail,
    }),
  });
  if (!res.ok) {
    console.error("[mail] Resend svarade", res.status, await res.text().catch(() => ""));
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Bekräftelse när någon ställer sig i kö på collaktiv.se. */
export async function sendWaitlistConfirmation(email: string, region: string) {
  const unsubscribe = unsubscribeUrl(email);
  const oneClick = unsubscribeUrl(email, { oneClick: true });
  if (!unsubscribe || !oneClick) {
    console.info("[mail] Ingen nyckel för avregistreringslänkar – inget mail skickat.");
    return;
  }

  const subject = `Du står i kön för Collaktiv i ${region}`;
  const text = [
    "Hej!",
    "",
    `Tack för att du ställt dig i kön. Vi hör av oss så fort Collaktiv startar i ${region}.`,
    "",
    "Med Collaktiv blir du belönad med rabatter hos lokala företag när du åker kollektivt.",
    "",
    `Har du frågor? Svara på det här mailet eller mejla ${CONTACT_EMAIL}.`,
    "",
    "Hälsningar,",
    "Collaktiv",
    SITE_URL,
    "",
    `Ångrat dig? Avregistrera dig här: ${unsubscribe}`,
  ].join("\n");

  const html = `<!doctype html>
<html lang="sv"><body style="margin:0;background:#f2faf7;font-family:Montserrat,Helvetica,Arial,sans-serif;color:#0f2a1f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2faf7;padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:20px;padding:36px 32px">
<tr><td style="font-size:20px;font-weight:800;color:#166849;letter-spacing:-0.3px">COLLAKTIV</td></tr>
<tr><td style="padding-top:28px;font-size:26px;line-height:1.2;font-weight:800">Du står i kön för ${esc(region)}!</td></tr>
<tr><td style="padding-top:16px;font-size:16px;line-height:1.6;color:#33473f">
Tack för att du ställt dig i kön. Vi hör av oss så fort Collaktiv startar i ${esc(region)}.
</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:1.6;color:#33473f">
Med Collaktiv blir du belönad med rabatter hos lokala företag när du åker kollektivt.
</td></tr>
<tr><td style="padding-top:12px;font-size:16px;line-height:1.6;color:#33473f">
Har du frågor? Svara på det här mailet eller mejla
<a href="mailto:${CONTACT_EMAIL}" style="color:#166849;font-weight:700">${CONTACT_EMAIL}</a>.
</td></tr>
<tr><td style="padding-top:28px">
<a href="${SITE_URL}" style="display:inline-block;background:#166849;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 22px;border-radius:999px">Läs mer om Collaktiv</a>
</td></tr>
</table>
<p style="max-width:520px;margin:20px auto 0;font-size:12px;line-height:1.6;color:#5b7168;text-align:center">
Du får det här mailet för att du anmälde dig på collaktiv.se.<br>
<a href="${esc(unsubscribe)}" style="color:#5b7168">Avregistrera dig</a>
</p>
</td></tr></table>
</body></html>`;

  await send({
    to: email,
    subject,
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${oneClick}>, <mailto:${CONTACT_EMAIL}?subject=Avregistrera>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  });
}

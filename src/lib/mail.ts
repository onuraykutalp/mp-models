import "server-only";

import nodemailer from "nodemailer";

const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://three15management.com";

export interface ScoutApplicationMail {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: Date;
  gender: string;
  height: number;
  city: string;
  instagram: string | null;
  message: string | null;
  photos: string[];
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const absolute = (url: string) => (url.startsWith("http") ? url : `${SITE}${url}`);

/** Sends the application to the agency inbox. Prefers the Resend HTTPS API (SMTP port 587 is blocked on the droplet). */
export async function sendScoutApplication(app: ScoutApplicationMail): Promise<boolean> {
  const to = process.env.SCOUT_TO || "info@three15management.com";

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey && (!host || !user || !pass)) {
    console.error("[mail] RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS are not set — application saved, email not sent.");
    return false;
  }
  const port = Number(process.env.SMTP_PORT || 587);
  const name = `${app.firstName} ${app.lastName}`.trim();
  const born = app.birthDate.toISOString().slice(0, 10);
  const adminUrl = `${SITE}/admin/scouted/${app.id}`;
  const photoLines = app.photos.map((url, i) => `Photo ${i + 1}: ${absolute(url)}`);
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", app.email],
    ["Phone", app.phone],
    ["Date of birth", born],
    ["Gender", app.gender],
    ["Height", `${app.height} cm`],
    ["City", app.city],
    ["Instagram", app.instagram || "—"],
  ];

  const text = [
    `New Get Scouted application — ${name}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "About",
    app.message || "—",
    "",
    photoLines.length ? photoLines.join("\n") : "No photos.",
    "",
    `Review in admin: ${adminUrl}`,
  ].join("\n");

  const html = `<div style="font-family:Georgia,serif;color:#121110;background:#f3efe8;padding:32px">
    <p style="letter-spacing:.2em;font-size:11px;text-transform:uppercase;color:#857f75">Three15 Management · Get Scouted</p>
    <h1 style="font-weight:400;font-size:28px;margin:8px 0 24px">${escapeHtml(name)}</h1>
    <table style="border-collapse:collapse;width:100%;max-width:560px">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:8px 16px 8px 0;color:#857f75;font-size:13px;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 0;font-size:15px">${escapeHtml(value)}</td></tr>`,
        )
        .join("")}
    </table>
    <p style="margin:24px 0 8px;color:#857f75;font-size:13px">About</p>
    <p style="white-space:pre-wrap;margin:0;max-width:560px">${escapeHtml(app.message || "—")}</p>
    ${
      app.photos.length
        ? `<p style="margin:24px 0 8px;color:#857f75;font-size:13px">Photos</p><p>${app.photos
            .map((url) => `<a href="${escapeHtml(absolute(url))}"><img src="${escapeHtml(absolute(url))}" alt="" width="160" style="margin:0 8px 8px 0;object-fit:cover" /></a>`)
            .join("")}</p>`
        : ""
    }
    <p style="margin-top:28px"><a href="${escapeHtml(adminUrl)}" style="color:#a4502f">Open in admin</a></p>
  </div>`;

  const subject = `Get Scouted — ${name}`;
  const from = process.env.SMTP_FROM || `"Three15 Management" <info@three15management.com>`;

  try {
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, reply_to: app.email, subject, text, html }),
      });
      if (!res.ok) {
        console.error("[mail] resend failed", res.status, await res.text());
        return false;
      }
      return true;
    }
    const transport = nodemailer.createTransport({
      host: host!,
      port,
      secure: port === 465,
      auth: { user: user!, pass: pass! },
    });
    await transport.sendMail({ from, to, replyTo: app.email, subject, text, html });
    return true;
  } catch (error) {
    console.error("[mail] scout application failed", error);
    return false;
  }
}

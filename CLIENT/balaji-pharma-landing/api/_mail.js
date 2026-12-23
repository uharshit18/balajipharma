import nodemailer from 'nodemailer';

// Sends the password reset email from the shop's own Gmail (free, about 500 emails a day). Env vars:
//   GMAIL_USER          the Gmail address
//   GMAIL_APP_PASSWORD  a Google "App password" for it (not the normal Gmail password)
const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;

/** Without both env vars there is no reset by email: the site then asks the retailer to WhatsApp or call. */
export const MAIL_READY = Boolean(GMAIL_USER && GMAIL_APP_PASSWORD);

export async function sendResetEmail(to, link) {
    const transport = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s/g, '') }, // Google shows it with spaces
    });
    // No name in the greeting: names are typed by whoever signs up, and must not reach another person's inbox.
    await transport.sendMail({
        from: { name: 'Balaji Pharma', address: GMAIL_USER },
        to,
        subject: 'Set a new password for Balaji Pharma',
        text: `Hello,

You asked to set a new password for your Balaji Pharma retailer account. Open this link to choose one:

${link}

The link works once and expires in 1 hour. If you did not ask for this, ignore this email: your password stays the same.

Balaji Pharma, Bhilwara`,
        html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0f172a;max-width:480px">
<p>Hello,</p>
<p>You asked to set a new password for your Balaji Pharma retailer account.</p>
<p><a href="${link}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">Set a new password</a></p>
<p>The link works once and expires in 1 hour. If you did not ask for this, ignore this email: your password stays the same.</p>
<p>Balaji Pharma, Bhilwara</p>
</div>`,
    });
}

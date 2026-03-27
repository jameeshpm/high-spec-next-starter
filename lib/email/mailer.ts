import nodemailer from "nodemailer";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`${name} is not set`);
  }
  return v;
}

export function createMailer() {
  const host = process.env.SMTP_HOST ?? "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = requireEnv("SMTP_USER");
  const pass = requireEnv("SMTP_PASS");

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
}): Promise<void> {
  const from =
    process.env.SMTP_FROM ?? `noreply <${process.env.SMTP_USER ?? "noreply"}>`;
  const transport = createMailer();
  await transport.sendMail({
    from,
    to: params.to,
    subject: "Reset your password",
    text: `You requested a password reset. Open this link to set a new password (expires in 1 hour):\n\n${params.resetUrl}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>You requested a password reset.</p><p><a href="${params.resetUrl}">Reset your password</a> (link expires in one hour).</p><p>If you did not request this, ignore this email.</p>`,
  });
}

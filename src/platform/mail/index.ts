import "server-only";
import nodemailer from "nodemailer";

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function readConfig(env: Record<string, string | undefined>): MailConfig {
  const port = Number(env.SMTP_PORT ?? "587");
  return {
    host: (env.SMTP_HOST ?? "").trim(),
    port: Number.isSafeInteger(port) && port > 0 ? port : 587,
    secure: env.SMTP_SECURE === "true",
    user: (env.SMTP_USER ?? "").trim(),
    pass: env.SMTP_PASS ?? "",
    from: (env.MAIL_FROM ?? "").trim() || "EasyRif <no-reply@easyrif.local>",
  };
}

/** Sin `SMTP_HOST` no hay proveedor de correo real configurado (modo demostración). */
export function isMailConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return readConfig(env).host.length > 0;
}

let cachedTransporter: ReturnType<typeof nodemailer.createTransport> | undefined;
let cachedHost: string | undefined;

function getTransporter(cfg: MailConfig) {
  if (!cachedTransporter || cachedHost !== cfg.host) {
    cachedTransporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    });
    cachedHost = cfg.host;
  }
  return cachedTransporter;
}

/**
 * Envía un correo por SMTP. Sin `SMTP_HOST` configurado (modo demostración, estado por
 * defecto del proyecto), no hay proveedor de correo real: el contenido se registra en la
 * consola del servidor para poder seguir el enlace manualmente.
 */
export async function sendMail(
  message: MailMessage,
  env: Record<string, string | undefined> = process.env,
): Promise<void> {
  const cfg = readConfig(env);
  if (!cfg.host) {
    if (env.NODE_ENV === "production") {
      throw new Error("SMTP_HOST es obligatorio en producción para enviar correos.");
    }
    console.info(
      `[correo demo] Sin SMTP configurado. Para: ${message.to} | Asunto: ${message.subject}\n${message.text}`,
    );
    return;
  }
  const transporter = getTransporter(cfg);
  await transporter.sendMail({
    from: cfg.from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}

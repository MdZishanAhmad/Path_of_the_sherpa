import { prisma } from './prisma'
import { parseJson } from './utils'

// Sends an email notification when SMTP_* variables are set. Silently does nothing otherwise.
export async function notify(subject, lines) {
  try {
    if (!process.env.SMTP_HOST) return
    const row = await prisma.setting.findUnique({ where: { key: 'site' } })
    const site = parseJson(row?.value, {})
    const to = site?.contact?.notifyEmail || site?.contact?.email
    if (!to) return
    const nodemailer = (await import('nodemailer')).default
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
    const text = Object.entries(lines).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')
    await transport.sendMail({ from: process.env.SMTP_FROM || to, to, subject, text, replyTo: lines.Email || undefined })
  } catch (e) {
    console.error('[mail] could not send notification:', e.message)
  }
}

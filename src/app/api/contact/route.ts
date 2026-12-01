import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { z } from 'zod'

const noNewlines = (val: string) => !/[\r\n]/.test(val)

const contactSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, 'Ingresá tu nombre.')
    .max(80, 'Nombre demasiado largo.')
    .refine(noNewlines, 'Formato de nombre inválido.'),
  apellido: z
    .string()
    .trim()
    .min(2, 'Ingresá tu apellido.')
    .max(80, 'Apellido demasiado largo.')
    .refine(noNewlines, 'Formato de apellido inválido.'),
  telefono: z
    .string()
    .trim()
    .min(6, 'Ingresá un teléfono válido.')
    .max(30, 'Teléfono demasiado largo.')
    .regex(/^[+\d\s()-]{6,30}$/, 'Ingresá un teléfono válido (solo números, +, -, paréntesis y espacios).'),
  correo: z
    .string()
    .trim()
    .email('Ingresá un correo electrónico válido.')
    .max(120, 'Correo demasiado largo.')
    .refine(noNewlines, 'Formato de correo inválido.'),
  mensaje: z
    .string()
    .trim()
    .min(10, 'El mensaje debe tener al menos 10 caracteres.')
    .max(2000, 'El mensaje no puede superar los 2000 caracteres.'),
  // Campo honeypot invisible (los humanos lo dejan vacío)
  website: z.string().max(200).optional(),
  // Marca de tiempo al montar el formulario (time-trap anti-bots)
  formLoadedAt: z.number().finite().optional(),
  // Token de Cloudflare Turnstile (cuando TURNSTILE_SECRET_KEY está configurada)
  turnstileToken: z.string().max(4096).optional(),
})

interface RateEntry {
  count: number
  resetAt: number
}

const IP_WINDOW_MS = 10 * 60 * 1000
const IP_MAX_REQUESTS = 5
const EMAIL_WINDOW_MS = 15 * 60 * 1000
const EMAIL_MAX_REQUESTS = 3
const MIN_FILL_TIME_MS = 2000
const MAX_BODY_BYTES = 16_384

const ipRateMap = new Map<string, RateEntry>()
const emailRateMap = new Map<string, RateEntry>()

function checkRateLimit(
  store: Map<string, RateEntry>,
  key: string,
  windowMs: number,
  maxRequests: number
): { limited: boolean; retryAfterSec: number } {
  const now = Date.now()

  // Limpieza periódica simple para evitar crecimiento indefinido
  if (store.size > 500) {
    for (const [k, entry] of store.entries()) {
      if (now > entry.resetAt) store.delete(k)
    }
  }

  const entry = store.get(key)
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return { limited: false, retryAfterSec: 0 }
  }

  if (entry.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    return { limited: true, retryAfterSec }
  }

  entry.count += 1
  return { limited: false, retryAfterSec: 0 }
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (!origin || !host) return true
  try {
    const originHost = new URL(origin).host
    return originHost === host
  } catch {
    return false
  }
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
  if (!secret) return true
  if (!token) return false

  try {
    const formData = new URLSearchParams()
    formData.set('secret', secret)
    formData.set('response', token)
    if (ip && ip !== 'unknown') formData.set('remoteip', ip)

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    })

    if (!res.ok) return false
    const data = (await res.json()) as { success?: boolean }
    return Boolean(data.success)
  } catch {
    return false
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const DEFAULT_DESTINATION_EMAIL = 'fran.sartirana@gmail.com'

export async function POST(request: Request) {
  try {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: 'Origen no autorizado.' }, { status: 403 })
    }

    const contentType = request.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) {
      return NextResponse.json({ error: 'Formato de solicitud inválido.' }, { status: 415 })
    }

    const contentLength = Number(request.headers.get('content-length') || '0')
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'El mensaje excede el tamaño permitido.' }, { status: 413 })
    }

    const forwardedFor = request.headers.get('x-forwarded-for')
    const ip = forwardedFor?.split(',')[0]?.trim() || 'unknown'

    const ipCheck = checkRateLimit(ipRateMap, ip, IP_WINDOW_MS, IP_MAX_REQUESTS)
    if (ipCheck.limited) {
      return NextResponse.json(
        { error: 'Demasiados envíos seguidos. Intentá de nuevo en unos minutos.' },
        {
          status: 429,
          headers: { 'Retry-After': String(ipCheck.retryAfterSec) },
        }
      )
    }

    const body = await request.json()
    const parsed = contactSchema.safeParse(body)

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Datos inválidos.'
      return NextResponse.json({ error: firstIssue }, { status: 400 })
    }

    const { nombre, apellido, telefono, correo, mensaje, website, formLoadedAt, turnstileToken } =
      parsed.data

    // Honeypot: si un bot completó el campo oculto, simulamos éxito sin enviar mail
    if (website && website.trim().length > 0) {
      return NextResponse.json({ ok: true })
    }

    // Time-trap: si el formulario se envió demasiado rápido (< 2s)
    if (typeof formLoadedAt === 'number' && Date.now() - formLoadedAt < MIN_FILL_TIME_MS) {
      return NextResponse.json(
        { error: 'Por favor tomate un momento para completar el formulario antes de enviarlo.' },
        { status: 400 }
      )
    }

    // Verificación de Cloudflare Turnstile si está configurado en entorno
    const turnstileOk = await verifyTurnstile(turnstileToken || '', ip)
    if (!turnstileOk) {
      return NextResponse.json(
        { error: 'Completá la verificación anti-bots antes de enviar.' },
        { status: 400 }
      )
    }

    // Rate limit adicional por correo electrónico
    const emailCheck = checkRateLimit(
      emailRateMap,
      correo.toLowerCase(),
      EMAIL_WINDOW_MS,
      EMAIL_MAX_REQUESTS
    )
    if (emailCheck.limited) {
      return NextResponse.json(
        { error: 'Ya recibimos varias consultas desde este correo. Esperá unos minutos.' },
        {
          status: 429,
          headers: { 'Retry-After': String(emailCheck.retryAfterSec) },
        }
      )
    }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'El servicio de correo no está configurado (falta RESEND_API_KEY).' },
        { status: 503 }
      )
    }

    const toEmail = process.env.RESEND_TO_EMAIL?.trim() || DEFAULT_DESTINATION_EMAIL
    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() || 'SicaEstudio <onboarding@resend.dev>'

    const resend = new Resend(apiKey)

    const safeNombre = escapeHtml(nombre)
    const safeApellido = escapeHtml(apellido)
    const safeTelefono = escapeHtml(telefono)
    const safeCorreo = escapeHtml(correo)
    const safeMensaje = escapeHtml(mensaje).replace(/\n/g, '<br />')

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: correo,
      subject: `Nueva consulta web de ${nombre} ${apellido} | SicaEstudio`,
      text: [
        `Nombre: ${nombre} ${apellido}`,
        `Teléfono: ${telefono}`,
        `Correo: ${correo}`,
        '',
        'Mensaje:',
        mensaje,
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; background:#FAF7F0; color:#1C1917; padding:32px; border-radius:16px; border:1px solid #E8DECF; max-width:600px; margin:0 auto;">
          <p style="font-size:11px; letter-spacing:0.2em; text-transform:uppercase; color:#846C12; margin:0 0 8px;">SicaEstudio · Nueva Consulta</p>
          <h2 style="margin:0 0 20px; font-size:22px; color:#1C1917;">Recibiste un mensaje desde la web</h2>
          <table style="width:100%; border-collapse:collapse; font-family: Arial, sans-serif; font-size:14px; margin-bottom:20px;">
            <tr>
              <td style="padding:8px 0; color:#57534E; width:120px;"><strong>Nombre:</strong></td>
              <td style="padding:8px 0; color:#1C1917;">${safeNombre} ${safeApellido}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; color:#57534E;"><strong>Teléfono:</strong></td>
              <td style="padding:8px 0; color:#1C1917;">${safeTelefono}</td>
            </tr>
            <tr>
              <td style="padding:8px 0; color:#57534E;"><strong>Correo:</strong></td>
              <td style="padding:8px 0; color:#1C1917;"><a href="mailto:${safeCorreo}" style="color:#846C12;">${safeCorreo}</a></td>
            </tr>
          </table>
          <div style="background:#FFFFFF; border:1px solid #E8DECF; border-radius:12px; padding:16px; font-family: Arial, sans-serif; font-size:14px; line-height:1.6; color:#1C1917;">
            <p style="margin:0 0 6px; font-size:12px; text-transform:uppercase; letter-spacing:0.08em; color:#57534E;">Mensaje</p>
            <p style="margin:0;">${safeMensaje}</p>
          </div>
        </div>
      `,
    })

    if (error) {
      return NextResponse.json(
        { error: 'No se pudo enviar el correo en este momento. Intentá nuevamente.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: 'Ocurrió un error al procesar tu consulta.' },
      { status: 500 }
    )
  }
}

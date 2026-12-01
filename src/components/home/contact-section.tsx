'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  Phone,
  Mail,
  MessageSquare,
} from 'lucide-react'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const SPRING_SOFT = { type: 'spring', stiffness: 360, damping: 28, mass: 0.85 } as const
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || ''

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          theme?: 'light' | 'dark' | 'auto'
          callback?: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
        }
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

export default function ContactSection() {
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [telefono, setTelefono] = useState('')
  const [correo, setCorreo] = useState('')
  const [mensaje, setMensaje] = useState('')
  // Honeypot anti-bots
  const [website, setWebsite] = useState('')
  const formLoadedAtRef = useRef<number>(Date.now())

  const turnstileContainerRef = useRef<HTMLDivElement | null>(null)
  const turnstileWidgetIdRef = useRef<string | null>(null)
  const [turnstileReady, setTurnstileReady] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [cooldownUntil, setCooldownUntil] = useState<number>(0)
  const [status, setStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    formLoadedAtRef.current = Date.now()
  }, [])

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileReady || !turnstileContainerRef.current) return
    if (!window.turnstile || turnstileWidgetIdRef.current) return

    turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: 'light',
      callback: (token: string) => setTurnstileToken(token),
      'expired-callback': () => setTurnstileToken(''),
      'error-callback': () => setTurnstileToken(''),
    })

    return () => {
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current)
        turnstileWidgetIdRef.current = null
      }
    }
  }, [turnstileReady])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const now = Date.now()
    if (now < cooldownUntil) {
      const waitSec = Math.ceil((cooldownUntil - now) / 1000)
      setStatus({
        type: 'error',
        message: `Esperá ${waitSec} segundos antes de enviar otra consulta.`,
      })
      return
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setStatus({
        type: 'error',
        message: 'Completá la verificación anti-bots antes de enviar.',
      })
      return
    }

    setSubmitting(true)
    setStatus(null)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          apellido,
          telefono,
          correo,
          mensaje,
          website,
          formLoadedAt: formLoadedAtRef.current,
          turnstileToken,
        }),
      })

      const data = (await res.json()) as { ok?: boolean; error?: string }

      if (!res.ok || !data.ok) {
        setStatus({
          type: 'error',
          message: data.error || 'No se pudo enviar el mensaje. Intentá de nuevo.',
        })
        if (TURNSTILE_SITE_KEY && window.turnstile && turnstileWidgetIdRef.current) {
          window.turnstile.reset(turnstileWidgetIdRef.current)
          setTurnstileToken('')
        }
        return
      }

      setStatus({
        type: 'success',
        message: '¡Gracias por escribirnos! Tu consulta fue enviada y te responderemos a la brevedad.',
      })
      setNombre('')
      setApellido('')
      setTelefono('')
      setCorreo('')
      setMensaje('')
      setWebsite('')
      formLoadedAtRef.current = Date.now()
      setCooldownUntil(Date.now() + 10_000)
      if (TURNSTILE_SITE_KEY && window.turnstile && turnstileWidgetIdRef.current) {
        window.turnstile.reset(turnstileWidgetIdRef.current)
        setTurnstileToken('')
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Error de conexión al enviar el formulario. Verificá tu internet e intentá nuevamente.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contacto"
      aria-labelledby="contact-heading"
      className="relative w-full py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FAF7F0] via-[#F6F3EC] to-[#F5EFE6] border-t border-[#E8DECF]/80 overflow-hidden"
    >
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="lazyOnload"
          onLoad={() => setTurnstileReady(true)}
        />
      )}

      {/* Resplandor decorativo cálido */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full bg-[#F0D79E]/25 blur-3xl -z-0"
      />

      <div className="relative z-10 max-w-3xl mx-auto space-y-10">
        {/* Encabezado */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="text-center space-y-3"
        >
          <h2
            id="contact-heading"
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1C1917] tracking-tight"
          >
            Contanos tu idea
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] max-w-xl mx-auto leading-relaxed">
            Dejanos tus datos y detalles de tu proyecto. Te respondemos por correo o teléfono para asesorarte a medida.
          </p>
        </motion.div>

        {/* Tarjeta del formulario */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
          className="bg-white/75 backdrop-blur-xl rounded-3xl border border-white/80 ring-1 ring-[#E8DECF]/80 p-6 sm:p-9 shadow-[0_16px_48px_rgba(28,25,23,0.06),inset_0_1px_0_rgba(255,255,255,0.85)]"
        >
          <AnimatePresence>
            {status && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className={`mb-6 flex items-start gap-2.5 p-4 rounded-2xl border text-sm ${
                  status.type === 'success'
                    ? 'bg-[#FAF7EC] border-[#DDC385] text-[#1C1917]'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#a18314]" />
                ) : (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                )}
                <span>{status.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form
            onSubmit={handleSubmit}
            toolname="enviar_consulta_sica"
            tooldescription="Envía una consulta comercial de diseño personalizado (etiquetas de vino, álbumes o papelería) a SicaEstudio."
            className="space-y-5"
          >
            {/* Honeypot invisible para bots */}
            <div aria-hidden="true" className="sr-only">
              <label htmlFor="contact-website">Sitio web</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-nombre"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Nombre
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="contact-nombre"
                    name="nombre"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="given-name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu nombre"
                    toolparamdescription="Nombre de la persona que realiza la consulta (mínimo 2 caracteres)."
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F0]/80 border border-[#E8DECF] rounded-xl text-[#1C1917] placeholder:text-[#78716C]/80 focus:outline-none focus:border-[#A18417] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-apellido"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Apellido
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="contact-apellido"
                    name="apellido"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="family-name"
                    value={apellido}
                    onChange={(e) => setApellido(e.target.value)}
                    placeholder="Tu apellido"
                    toolparamdescription="Apellido de la persona que realiza la consulta (mínimo 2 caracteres)."
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F0]/80 border border-[#E8DECF] rounded-xl text-[#1C1917] placeholder:text-[#78716C]/80 focus:outline-none focus:border-[#A18417] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-telefono"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Teléfono
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="contact-telefono"
                    name="telefono"
                    type="tel"
                    required
                    minLength={6}
                    maxLength={30}
                    autoComplete="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+54 9 ..."
                    toolparamdescription="Número de teléfono o WhatsApp de contacto."
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F0]/80 border border-[#E8DECF] rounded-xl text-[#1C1917] placeholder:text-[#78716C]/80 focus:outline-none focus:border-[#A18417] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-correo"
                  className="block text-xs font-semibold text-[#1C1917] mb-1.5"
                >
                  Correo
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="contact-correo"
                    name="correo"
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="tu@correo.com"
                    toolparamdescription="Correo electrónico válido para responder la consulta."
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F0]/80 border border-[#E8DECF] rounded-xl text-[#1C1917] placeholder:text-[#78716C]/80 focus:outline-none focus:border-[#A18417] focus:bg-white transition"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-mensaje"
                className="block text-xs font-semibold text-[#1C1917] mb-1.5"
              >
                Mensaje
              </label>
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-[#78716C] absolute left-3.5 top-3.5 pointer-events-none" />
                <textarea
                  id="contact-mensaje"
                  name="mensaje"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={2000}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Contanos qué tipo de diseño buscás (etiquetas de vino, álbum personalizado, papelería...), cantidades estimadas o fecha ideal."
                  toolparamdescription="Detalle del proyecto, tipo de producto, cantidades estimadas o fecha deseada (mínimo 10 caracteres)."
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#FAF7F0]/80 border border-[#E8DECF] rounded-xl text-[#1C1917] placeholder:text-[#78716C]/80 focus:outline-none focus:border-[#A18417] focus:bg-white transition resize-y"
                />
              </div>
            </div>

            <div
              className={`pt-2 flex flex-col gap-4 sm:flex-row sm:items-center ${
                TURNSTILE_SITE_KEY ? 'sm:justify-between' : 'sm:justify-end'
              }`}
            >
              {TURNSTILE_SITE_KEY && (
                <div className="flex justify-center sm:justify-start">
                  <div ref={turnstileContainerRef} />
                </div>
              )}

              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SOFT}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1C1917] hover:bg-[#292524] text-[#FAF7F0] text-sm font-medium transition shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#DDC385]" />
                    <span>Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-[#DDC385]" />
                    <span>Enviar Consulta</span>
                  </>
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  )
}

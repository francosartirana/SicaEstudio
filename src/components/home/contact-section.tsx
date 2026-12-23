'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { FoldSend, type FoldSendPhase } from '@/components/ui/fold-send'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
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

  const [sendPhase, setSendPhase] = useState<FoldSendPhase>('idle')
  const [isFlipped, setIsFlipped] = useState(false)
  const [cooldownUntil, setCooldownUntil] = useState<number>(0)
  const [status, setStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  useEffect(() => {
    formLoadedAtRef.current = Date.now()
    if (typeof window !== 'undefined' && window.turnstile) {
      setTurnstileReady(true)
    }
  }, [])

  useEffect(() => {
    if (!isFlipped) return
    const timer = window.setTimeout(() => {
      setIsFlipped(false)
      setSendPhase('idle')
      setStatus(null)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [isFlipped])

  const handleFoldComplete = useCallback(() => {
    setIsFlipped(true)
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

    setSendPhase('sending')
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
        setSendPhase('idle')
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
      setSendPhase('folded')
    } catch {
      setSendPhase('idle')
      setStatus({
        type: 'error',
        message: 'Error de conexión al enviar el formulario. Verificá tu internet e intentá nuevamente.',
      })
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

        {/* Tarjeta del formulario con giro 3D de 180° */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
          className="[perspective:1400px]"
        >
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.75, ease: EASE_OUT }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative"
          >
            {/* Cara frontal: Formulario */}
            <div className="bg-white/75 backdrop-blur-xl rounded-3xl border border-white/80 ring-1 ring-[#E8DECF]/80 p-6 sm:p-9 shadow-[0_16px_48px_rgba(28,25,23,0.06),inset_0_1px_0_rgba(255,255,255,0.85)] [backface-visibility:hidden]">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div className="sica-input-group">
                <input
                  id="contact-nombre"
                  name="nombre"
                  type="text"
                  required
                  suppressHydrationWarning
                  minLength={2}
                  maxLength={80}
                  autoComplete="given-name"
                  value={nombre}
                  data-filled={nombre.length > 0 ? 'true' : 'false'}
                  onChange={(e) => setNombre(e.target.value)}
                  toolparamdescription="Nombre de la persona que realiza la consulta (mínimo 2 caracteres)."
                />
                <label htmlFor="contact-nombre">Nombre</label>
              </div>

              <div className="sica-input-group">
                <input
                  id="contact-apellido"
                  name="apellido"
                  type="text"
                  required
                  suppressHydrationWarning
                  minLength={2}
                  maxLength={80}
                  autoComplete="family-name"
                  value={apellido}
                  data-filled={apellido.length > 0 ? 'true' : 'false'}
                  onChange={(e) => setApellido(e.target.value)}
                  toolparamdescription="Apellido de la persona que realiza la consulta (mínimo 2 caracteres)."
                />
                <label htmlFor="contact-apellido">Apellido</label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sica-input-group">
                <input
                  id="contact-telefono"
                  name="telefono"
                  type="tel"
                  required
                  suppressHydrationWarning
                  minLength={6}
                  maxLength={30}
                  autoComplete="tel"
                  value={telefono}
                  data-filled={telefono.length > 0 ? 'true' : 'false'}
                  onChange={(e) => setTelefono(e.target.value)}
                  toolparamdescription="Número de teléfono o WhatsApp de contacto."
                />
                <label htmlFor="contact-telefono">Teléfono</label>
              </div>

              <div className="sica-input-group">
                <input
                  id="contact-correo"
                  name="correo"
                  type="email"
                  required
                  suppressHydrationWarning
                  maxLength={120}
                  autoComplete="email"
                  value={correo}
                  data-filled={correo.length > 0 ? 'true' : 'false'}
                  onChange={(e) => setCorreo(e.target.value)}
                  toolparamdescription="Correo electrónico válido para responder la consulta."
                />
                <label htmlFor="contact-correo">Correo</label>
              </div>
            </div>

            <div className="sica-input-group">
              <textarea
                id="contact-mensaje"
                name="mensaje"
                rows={4}
                required
                minLength={10}
                maxLength={2000}
                value={mensaje}
                data-filled={mensaje.length > 0 ? 'true' : 'false'}
                onChange={(e) => setMensaje(e.target.value)}
                toolparamdescription="Detalle del proyecto, tipo de producto, cantidades estimadas o fecha deseada (mínimo 10 caracteres)."
                className="resize-y"
              />
              <label htmlFor="contact-mensaje">Mensaje</label>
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

              <FoldSend
                phase={sendPhase}
                onFoldComplete={handleFoldComplete}
                className="w-full sm:w-auto"
              />
            </div>
          </form>
            </div>

            {/* Cara trasera: Mensaje de agradecimiento durante 5 segundos */}
            <div
              aria-hidden={!isFlipped}
              className="absolute inset-0 bg-white/85 backdrop-blur-xl rounded-3xl border border-white/85 ring-1 ring-[#DDC385]/80 p-8 sm:p-12 shadow-[0_20px_56px_rgba(28,25,23,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col items-center justify-center text-center gap-5 [backface-visibility:hidden] [transform:rotateY(180deg)]"
            >
              <motion.div
                initial={false}
                animate={isFlipped ? { scale: [0.8, 1.08, 1], rotate: [-8, 4, 0] } : { scale: 0.9 }}
                transition={{ duration: 0.5, delay: 0.25, ease: EASE_OUT }}
                className="w-16 h-16 rounded-full bg-[#FAF7EC] border border-[#DDC385] flex items-center justify-center text-[#a18314] shadow-sm"
              >
                <CheckCircle2 className="w-8 h-8" />
              </motion.div>

              <div className="space-y-2 max-w-md">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a18314]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Consulta recibida
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] tracking-tight">
                  ¡Gracias por escribirnos!
                </h3>
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                  Tu mensaje fue enviado correctamente. Te responderemos a la brevedad para asesorarte con tu diseño a medida.
                </p>
              </div>

              <div className="w-full max-w-xs space-y-2 pt-2">
                <div className="h-1.5 w-full rounded-full bg-[#E8DECF]/80 overflow-hidden">
                  {isFlipped && (
                    <motion.div
                      initial={{ scaleX: 1 }}
                      animate={{ scaleX: 0 }}
                      transition={{ duration: 5, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-[#a18314] via-[#DDC385] to-[#a18314]"
                    />
                  )}
                </div>
                <p className="text-[11px] text-[#78716C]">
                  Volviendo al formulario en unos segundos...
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

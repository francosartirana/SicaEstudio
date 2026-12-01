'use client'

import { Suspense, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Lock, Mail, Loader2, ArrowLeft, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Orb } from '@/components/ui/orb'
import { BorderGlow } from '@/components/ui/border-glow'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const SPRING_SOFT = { type: 'spring', stiffness: 360, damping: 28, mass: 0.85 } as const

function sanitizeRedirectPath(raw: string | null): string {
  if (!raw) return '/admin'
  // Previene Open Redirect (ej: //evil.com, https://evil.com, /\evil.com)
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) {
    return '/admin'
  }
  return raw
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = sanitizeRedirectPath(searchParams.get('redirectTo'))
  const queryError = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(
    queryError === 'supabase_not_configured'
      ? 'Supabase no está configurado en .env.local. Agregá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.'
      : null
  )
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (signInError) {
      setError(signInError.message || 'Credenciales inválidas. Verificá tu correo y contraseña.')
      setLoading(false)
      return
    }

    router.replace(redirectTo)
    router.refresh()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: EASE_OUT }}
      className="w-full max-w-md"
    >
      <BorderGlow
        colors={['#F0D79E', '#A18417', '#9AA484']}
        backgroundColor="rgba(20, 18, 15, 0.78)"
        borderRadius={28}
        glowColor="43 68% 68%"
        glowRadius={42}
        glowIntensity={1.05}
        coneSpread={26}
        edgeSensitivity={32}
        animated
      >
        <div className="p-7 sm:p-9 space-y-6">
          {/* Header de marca */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT }}
            className="text-center space-y-3"
          >
            <motion.div
              whileHover={{ scale: 1.06, rotate: -3 }}
              transition={SPRING_SOFT}
              className="relative inline-flex items-center justify-center w-14 h-14 rounded-full overflow-hidden border border-[#DDC385]/70 bg-[#1C1917] mx-auto shadow-[0_8px_24px_rgba(161,132,23,0.28)]"
            >
              <Image
                src="/logo.jpg"
                alt="SicaEstudio"
                fill
                sizes="56px"
                className="object-cover"
              />
            </motion.div>

            <div className="space-y-1">
              <h1 className="font-serif text-2xl font-bold text-[#FAF7F0] tracking-tight">
                Acceso Administrativo
              </h1>
              <p className="text-xs text-[#C4B59D]">
                Ingresá tus credenciales para gestionar el catálogo
              </p>
            </div>
          </motion.div>

          {/* Error animado */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.25, ease: EASE_OUT }}
                className="flex items-start gap-2.5 p-3.5 text-xs text-red-200 bg-red-950/55 backdrop-blur-md border border-red-400/35 rounded-2xl"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-300" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Formulario */}
          <form onSubmit={handleLogin} className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.16, ease: EASE_OUT }}
            >
              <label
                className="block text-xs font-semibold text-[#E8DECF] mb-1.5"
                htmlFor="email"
              >
                Correo Electrónico
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-[#A8A29E] group-focus-within:text-[#DDC385] absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  required
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white/5 border border-white/15 rounded-xl text-[#FAF7F0] placeholder:text-[#78716C] focus:outline-none focus:border-[#DDC385]/80 focus:bg-white/10 transition"
                  placeholder="admin@sicaestudio.com"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22, ease: EASE_OUT }}
            >
              <label
                className="block text-xs font-semibold text-[#E8DECF] mb-1.5"
                htmlFor="password"
              >
                Contraseña
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-[#A8A29E] group-focus-within:text-[#DDC385] absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  suppressHydrationWarning
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-white/5 border border-white/15 rounded-xl text-[#FAF7F0] placeholder:text-[#78716C] focus:outline-none focus:border-[#DDC385]/80 focus:bg-white/10 transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#DDC385] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.28, ease: EASE_OUT }}
              className="pt-1"
            >
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.975 }}
                transition={SPRING_SOFT}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#DDC385] via-[#F0D79E] to-[#C5A236] hover:brightness-105 text-[#1C1917] font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-[0_10px_28px_rgba(221,195,133,0.28)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <span>Ingresar al Panel</span>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* Volver al sitio */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.34 }}
            className="pt-2 border-t border-white/10 text-center"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#C4B59D] hover:text-[#F0D79E] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a la web pública</span>
            </Link>
          </motion.div>
        </div>
      </BorderGlow>
    </motion.div>
  )
}

export default function LoginPage() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen flex items-center justify-center bg-[#0D0C0A] px-4 py-10 overflow-hidden">
        {/* Fondo Orb de React Bits adaptado a tonos oscuros + dorado SicaEstudio */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center"
        >
          <div className="h-[min(92vw,760px)] w-[min(92vw,760px)] opacity-90">
            <Orb
              colors={['#F0D79E', '#A18417', '#3E4731']}
              backgroundColor="#0D0C0A"
              hoverIntensity={0.28}
              rotateOnHover
            />
          </div>
        </div>

        <div className="relative z-10 w-full flex justify-center">
          <Suspense
            fallback={
              <div className="text-sm text-[#C4B59D] animate-pulse">
                Cargando formulario...
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </MotionConfig>
  )
}

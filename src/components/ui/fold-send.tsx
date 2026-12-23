'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, Send, Check } from 'lucide-react'

export type FoldSendPhase = 'idle' | 'sending' | 'folded'

export interface FoldSendProps {
  phase?: FoldSendPhase
  disabled?: boolean
  label?: string
  sendingLabel?: string
  onFoldComplete?: () => void
  className?: string
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const

export function FoldSend({
  phase = 'idle',
  disabled = false,
  label = 'Enviar Consulta',
  sendingLabel = 'Enviando...',
  onFoldComplete,
  className = '',
}: FoldSendProps) {
  useEffect(() => {
    if (phase !== 'folded') return
    const timer = window.setTimeout(() => {
      onFoldComplete?.()
    }, 780)
    return () => window.clearTimeout(timer)
  }, [phase, onFoldComplete])

  const isFolded = phase === 'folded'
  const isSending = phase === 'sending'

  return (
    <motion.button
      type="submit"
      disabled={disabled || isSending || isFolded}
      whileHover={!disabled && phase === 'idle' ? { scale: 1.02, y: -1 } : undefined}
      whileTap={!disabled && phase === 'idle' ? { scale: 0.97 } : undefined}
      animate={
        isFolded
          ? {
              scale: [1, 0.94, 0.88, 1],
              rotateX: [0, 18, 0],
            }
          : { scale: 1, rotateX: 0 }
      }
      transition={{ duration: 0.65, ease: EASE_OUT }}
      style={{ transformPerspective: 800 }}
      className={`relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1C1917] hover:bg-[#292524] text-[#FAF7F0] text-sm font-medium transition-colors shadow-[0_10px_28px_rgba(28,25,23,0.18)] hover:shadow-[0_14px_34px_rgba(28,25,23,0.24)] border border-[#DDC385]/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a18314] disabled:opacity-75 cursor-pointer ${className}`}
    >
      {/* Pliegue dorado diagonal al plegar */}
      <AnimatePresence>
        {isFolded && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, x: '-100%', skewX: -20 }}
            animate={{ opacity: [0, 0.45, 0], x: '160%' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#F0D79E]/60 to-transparent"
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {isSending ? (
          <motion.span
            key="sending"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="inline-flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#DDC385]" />
            <span>{sendingLabel}</span>
          </motion.span>
        ) : isFolded ? (
          <motion.span
            key="folded"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="inline-flex items-center gap-2.5"
          >
            {/* Avión / sobre plegándose y saliendo */}
            <motion.span
              initial={{ x: 0, y: 0, rotate: 0, scale: 1 }}
              animate={{
                x: [0, -3, 18, 28],
                y: [0, 2, -10, -18],
                rotate: [0, -12, 14, 24],
                scale: [1, 1.08, 0.9, 0.4],
                opacity: [1, 1, 0.9, 0],
              }}
              transition={{ duration: 0.68, ease: EASE_OUT }}
              className="inline-flex items-center justify-center"
            >
              <Send className="w-4 h-4 text-[#F0D79E]" />
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15, duration: 0.25 }}
              className="inline-flex items-center gap-1.5 text-[#F0D79E]"
            >
              <Check className="w-4 h-4" />
              <span>¡Enviado!</span>
            </motion.span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="inline-flex items-center gap-2.5"
          >
            <Send className="w-4 h-4 text-[#DDC385]" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}

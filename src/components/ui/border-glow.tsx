'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export interface BorderGlowProps {
  children: ReactNode
  className?: string
  /** Three hex colors for the mesh gradient border */
  colors?: [string, string, string]
  /** Card surface background color */
  backgroundColor?: string
  /** Corner radius in pixels */
  borderRadius?: number
  /** Pointer proximity to edge threshold (0-100) */
  edgeSensitivity?: number
  /** HSL glow color string formatted as "H S% L%" */
  glowColor?: string
  /** Outer glow spread in pixels */
  glowRadius?: number
  /** Multiplier for glow opacity */
  glowIntensity?: number
  /** Width of the directional cone mask (5-45) */
  coneSpread?: number
  /** Play an intro sweep animation on mount */
  animated?: boolean
}

export function BorderGlow({
  children,
  className = '',
  colors = ['#F0D79E', '#A18417', '#9AA484'],
  backgroundColor = 'rgba(20, 18, 15, 0.78)',
  borderRadius = 28,
  edgeSensitivity = 30,
  glowColor = '43 68% 68%',
  glowRadius = 40,
  glowIntensity = 1.0,
  coneSpread = 25,
  animated = true,
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const [angle, setAngle] = useState(45)
  const [proximity, setProximity] = useState(animated ? 0.85 : 0.25)

  useEffect(() => {
    if (!animated) return
    let rafId = 0
    const start = performance.now()
    const duration = 1800

    const sweep = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      setAngle(45 + t * 360)
      setProximity(Math.sin(t * Math.PI) * 0.85 + 0.22)
      if (t < 1) {
        rafId = requestAnimationFrame(sweep)
      }
    }

    rafId = requestAnimationFrame(sweep)
    return () => cancelAnimationFrame(rafId)
  }, [animated])

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const cx = rect.width / 2
      const cy = rect.height / 2

      const deg = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90
      setAngle(deg)

      const distLeft = x
      const distRight = rect.width - x
      const distTop = y
      const distBottom = rect.height - y
      const minEdge = Math.min(distLeft, distRight, distTop, distBottom)
      const threshold = Math.max(24, (edgeSensitivity / 100) * Math.min(rect.width, rect.height))
      const edgeFactor = Math.max(0.28, Math.min(1, 1 - minEdge / threshold + 0.35))
      setProximity(edgeFactor)
    },
    [edgeSensitivity]
  )

  const handlePointerLeave = useCallback(() => {
    setProximity(0.25)
  }, [])

  const effectiveGlowOpacity = Math.min(1, proximity * glowIntensity)
  const spreadDeg = Math.max(10, Math.min(90, coneSpread * 2.2))

  const meshGradient = `
    radial-gradient(at 18% 18%, ${colors[0]} 0px, transparent 55%),
    radial-gradient(at 84% 22%, ${colors[1]} 0px, transparent 55%),
    radial-gradient(at 52% 88%, ${colors[2]} 0px, transparent 55%),
    linear-gradient(135deg, ${colors[0]}, ${colors[1]}, ${colors[2]})
  `

  const conicMask = `conic-gradient(from ${angle - spreadDeg / 2}deg at 50% 50%, transparent 0deg, #fff ${spreadDeg * 0.45}deg, #fff ${spreadDeg * 0.55}deg, transparent ${spreadDeg}deg)`

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ borderRadius }}
      className={`relative group isolate ${className}`}
    >
      {/* Outer directional glow */}
      <div
        aria-hidden="true"
        style={{
          borderRadius: borderRadius + 4,
          inset: -Math.round(glowRadius * 0.35),
          background: `conic-gradient(from ${angle - spreadDeg / 2}deg at 50% 50%, transparent 0deg, hsl(${glowColor} / 0.55) ${spreadDeg * 0.5}deg, transparent ${spreadDeg}deg)`,
          filter: `blur(${Math.round(glowRadius * 0.65)}px)`,
          opacity: effectiveGlowOpacity,
        }}
        className="pointer-events-none absolute -z-10 transition-opacity duration-300"
      />

      {/* Mesh-gradient directional border */}
      <div
        aria-hidden="true"
        style={{
          borderRadius,
          WebkitMaskImage: conicMask,
          maskImage: conicMask,
          opacity: Math.min(1, 0.45 + effectiveGlowOpacity * 0.55),
        }}
        className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
      >
        <div
          style={{
            borderRadius,
            padding: '1.5px',
            background: meshGradient,
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
          }}
          className="h-full w-full"
        />
      </div>

      {/* Subtle ambient border */}
      <div
        aria-hidden="true"
        style={{ borderRadius }}
        className="pointer-events-none absolute inset-0 z-0 border border-[#DDC385]/20"
      />

      {/* Inner frosted dark card */}
      <div
        style={{
          borderRadius: borderRadius - 1,
          backgroundColor,
        }}
        className="relative z-20 h-full w-full backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(240,215,158,0.18)]"
      >
        {children}
      </div>
    </div>
  )
}

'use client'

import { useEffect, useRef } from 'react'

export interface LineSpiralProps {
  /** Edge fade intensity from 0 to 1 */
  fade?: number
  /** Visual arrangement variation */
  variation?: 'gold' | 'editorial' | 'warm'
  /** Overall canvas opacity (0 to 1) */
  opacity?: number
  /** Trigger lines emerging outward on mount */
  intro?: boolean
  /** Rotation and tunnel speed multiplier */
  speed?: number
  /** Additional CSS classes */
  className?: string
}

interface PulseWave {
  t: number
  strength: number
}

const PALETTES: Record<
  NonNullable<LineSpiralProps['variation']>,
  { colors: string[]; glow: string }
> = {
  gold: {
    colors: ['#A18417', '#C5A236', '#DDC385', '#9AA484', '#B5942B'],
    glow: 'rgba(161, 132, 23, 0.35)',
  },
  editorial: {
    colors: ['#A18417', '#846C12', '#DDC385', '#5A6347', '#C4B59D'],
    glow: 'rgba(221, 195, 133, 0.4)',
  },
  warm: {
    colors: ['#C5A236', '#DDC385', '#F0D79E', '#A18417', '#9AA484'],
    glow: 'rgba(240, 215, 158, 0.45)',
  },
}

export function LineSpiral({
  fade = 0.85,
  variation = 'gold',
  opacity = 0.72,
  intro = true,
  speed = 1,
  className = '',
}: LineSpiralProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const palette = PALETTES[variation]
    const LINE_COUNT = 34
    const SEGMENTS = 54
    const waves: PulseWave[] = []

    const pointer = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      active: false,
    }

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    const startTime = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      pointer.targetX = (e.clientX - rect.left) / rect.width
      pointer.targetY = (e.clientY - rect.top) / rect.height
      pointer.active = true
    }

    const onPointerDown = () => {
      waves.push({ t: 0, strength: 1 })
      if (waves.length > 4) waves.shift()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001 * speed
      const introProgress = intro ? Math.min(1, (now - startTime) / 1400) : 1
      const introEase = 1 - Math.pow(1 - introProgress, 3)

      pointer.x += (pointer.targetX - pointer.x) * 0.06
      pointer.y += (pointer.targetY - pointer.y) * 0.06

      ctx.clearRect(0, 0, width, height)

      // Update click light waves
      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].t += 0.018
        if (waves[i].t > 1.35) {
          waves.splice(i, 1)
        }
      }

      const cx = width * 0.5 + (pointer.x - 0.5) * width * 0.05
      const cy = height * 0.5 + (pointer.y - 0.5) * height * 0.05
      const maxRadius = Math.hypot(width, height) * 0.62

      const cursorPxX = pointer.x * width
      const cursorPxY = pointer.y * height
      const cursorInfluenceRadius = Math.min(width, height) * 0.34

      ctx.save()
      ctx.lineCap = 'round'

      for (let l = 0; l < LINE_COUNT; l++) {
        const baseAngle = (l / LINE_COUNT) * Math.PI * 2
        const color = palette.colors[l % palette.colors.length]
        const speedOffset = 0.85 + (l % 5) * 0.08
        const twistAmount = 2.6 + (l % 3) * 0.45

        let prevX = 0
        let prevY = 0

        for (let s = 0; s <= SEGMENTS; s++) {
          const rawDepth = (s / SEGMENTS + elapsed * 0.16 * speedOffset) % 1
          const depth = rawDepth * introEase
          const r = Math.pow(depth, 1.55) * maxRadius

          const angle =
            baseAngle +
            depth * twistAmount +
            elapsed * 0.14 * (l % 2 === 0 ? 1 : -0.6)

          const x = cx + Math.cos(angle) * r
          const y = cy + Math.sin(angle) * r

          if (s > 0 && rawDepth > 0.04) {
            const dx = x - cursorPxX
            const dy = y - cursorPxY
            const distToCursor = Math.hypot(dx, dy)
            const cursorBoost =
              pointer.active && distToCursor < cursorInfluenceRadius
                ? (1 - distToCursor / cursorInfluenceRadius) * 0.55
                : 0

            let waveBoost = 0
            for (let w = 0; w < waves.length; w++) {
              const dist = Math.abs(depth - waves[w].t)
              if (dist < 0.16) {
                waveBoost += (1 - dist / 0.16) * 0.5 * waves[w].strength
              }
            }

            // Smooth fade at center and outer edges
            const centerFade = Math.min(1, depth * 4)
            const edgeFade =
              fade > 0 ? Math.max(0, 1 - Math.pow(depth, 2.2) * fade) : 1
            const segAlpha = Math.min(
              1,
              (0.16 + depth * 0.32 + cursorBoost + waveBoost) *
                centerFade *
                edgeFade *
                opacity
            )

            if (segAlpha > 0.01) {
              ctx.beginPath()
              ctx.moveTo(prevX, prevY)
              ctx.lineTo(x, y)
              ctx.strokeStyle = color
              ctx.globalAlpha = segAlpha
              ctx.lineWidth =
                0.75 + depth * 1.65 + cursorBoost * 1.4 + waveBoost * 1.2
              ctx.stroke()
            }
          }

          prevX = x
          prevY = y
        }
      }

      ctx.restore()

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    if (prefersReducedMotion) {
      drawFrame(startTime + 1500)
    } else {
      rafId = requestAnimationFrame(drawFrame)
    }

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [fade, variation, opacity, intro, speed])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  )
}

'use client'

import { motion } from 'framer-motion'
import FoldText from '@/components/ui/fold-text'
import SpecularButton from '@/components/ui/specular-button'
import { MessageCircle, ArrowDown, ArrowRight } from 'lucide-react'

// Curva de desaceleración suave (Emil Kowalski standard ease-out)
const EASE_OUT = [0.16, 1, 0.3, 1] as const

interface HeroDesktopProps {
  whatsappUrl: string
}

export function HeroDesktopContent({ whatsappUrl }: HeroDesktopProps) {
  return (
    <div className="flex flex-col space-y-8 text-left z-10">
      <div>
        <h1 className="font-sica-logo text-[7.5rem] xl:text-[10.5rem] font-bold tracking-[0.12em] text-[#a18314] leading-none">
          <FoldText
            text="SICA"
            foldStyle="paper"
            hinge="top"
            duration={0.8}
            stagger={0.06}
            hoverRefold={true}
            className="font-sica-logo"
          />
        </h1>
      </div>

      {/* Slogan entrando desde la izquierda (visible desde SSR para no retrasar LCP) */}
      <motion.p
        initial={{ x: -20, opacity: 1 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{
          delay: 0.1,
          duration: 0.45,
          ease: EASE_OUT,
        }}
        className="text-[#57534E] text-base lg:text-lg max-w-lg leading-relaxed"
      >
        Creamos etiquetas personalizadas, álbumes de figuritas y papelería, cuidando cada detalle para hacer de cada proyecto algo único y especial.
      </motion.p>

      {/* Botones entrando con fade-in desde abajo */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          delay: 0.75,
          duration: 0.7,
          ease: EASE_OUT,
        }}
        className="flex items-center gap-4 pt-2"
      >
        <SpecularButton
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="lg"
          radius={18}
          tint="#1C1917"
          tintOpacity={0.95}
          textColor="#FAF7F0"
          lineColor="#F0D79E"
          baseColor="#a18314"
          intensity={1}
          idleIntensity={0.35}
          shineSize={10}
          shineFade={34}
          thickness={1.2}
          glow={1}
          followMouse
          proximity={250}
          className="!px-7 !py-4 !text-sm"
        >
          <MessageCircle className="w-5 h-5 text-[#DDC385]" />
          <span>Pedir por WhatsApp</span>
        </SpecularButton>
        <SpecularButton
          href="/proyectos"
          size="lg"
          radius={18}
          tint="#FFFFFF"
          tintOpacity={0.85}
          blur={10}
          textColor="#1C1917"
          lineColor="#a18314"
          baseColor="#DDC385"
          intensity={1}
          idleIntensity={0.35}
          shineSize={10}
          shineFade={34}
          thickness={1.2}
          glow={1}
          followMouse
          proximity={250}
          className="!px-6 !py-4 !text-sm"
        >
          <span>Ver Trabajos</span>
          <ArrowRight className="w-4 h-4 text-[#a18314]" />
        </SpecularButton>
      </motion.div>
    </div>
  )
}

export function HeroMobileContent() {
  return (
    <>
      {/* Bloque Central Centrado: Nombre y Slogan Completo */}
      <div className="flex flex-col items-center justify-center my-auto pt-28 sm:pt-32 pb-16 px-2 z-10 max-w-sm sm:max-w-md mx-auto">
        <div>
          <h1 className="font-sica-logo text-[6.75rem] sm:text-[9.5rem] font-bold tracking-[0.12em] text-[#a18314] leading-none">
            <FoldText
              text="SICA"
              foldStyle="paper"
              hinge="top"
              duration={0.8}
              stagger={0.06}
              hoverRefold={true}
              className="font-sica-logo"
            />
          </h1>
        </div>

        {/* Slogan entrando desde la izquierda (visible desde SSR para no retrasar LCP) */}
        <motion.p
          initial={{ x: -20, opacity: 1 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{
            delay: 0.1,
            duration: 0.45,
            ease: EASE_OUT,
          }}
          className="text-[#57534E] text-sm sm:text-base leading-relaxed pt-4 max-w-xs sm:max-w-sm"
        >
          Creamos etiquetas personalizadas, álbumes de figuritas y papelería, cuidando cada detalle para hacer de cada proyecto algo único y especial.
        </motion.p>
      </div>

      {/* Botón flotante inferior: "Ver Diseños" entrando con fade-in desde abajo */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          delay: 0.75,
          duration: 0.7,
          ease: EASE_OUT,
        }}
        className="absolute bottom-7 inset-x-0 flex justify-center z-20 pointer-events-auto"
      >
        <a
          href="#espiral-mobile"
          className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E8DECF] text-[#1C1917] font-medium text-xs tracking-wide shadow-md hover:shadow-lg hover:border-[#DDC385] transition-all duration-200 active:scale-95 animate-bounce"
        >
          <span>Ver Diseños</span>
          <ArrowDown className="w-4 h-4 text-[#A18417] group-hover:translate-y-0.5 transition-transform" />
        </a>
      </motion.div>
    </>
  )
}

interface HeroSpiralWrapperProps {
  children: React.ReactNode
  className?: string
}

export function HeroDesktopSpiral({ children, className = '' }: HeroSpiralWrapperProps) {
  return (
    <motion.div
      initial={{ x: 140, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{
        delay: 0.35,
        duration: 0.9,
        ease: EASE_OUT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function HeroMobileSpiral({ children, className = '' }: HeroSpiralWrapperProps) {
  return (
    <motion.div
      initial={{ x: 80, opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.85,
        ease: EASE_OUT,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

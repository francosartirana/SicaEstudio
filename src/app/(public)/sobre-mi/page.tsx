import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { buildWhatsAppLink } from '@/lib/whatsapp'

export const metadata: Metadata = {
  title: 'Sobre mí | SicaEstudio',
  description:
    'Conocé la historia, el enfoque creativo y el proceso detrás de SicaEstudio.',
}

export default function SobreMiPage() {
  const whatsappUrl = buildWhatsAppLink(
    '¡Hola SicaEstudio! Estuve leyendo la sección Sobre mí y me gustaría consultar por un diseño personalizado.'
  )

  return (
    <section className="relative w-full min-h-[calc(100vh-5rem)] pt-32 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 bg-[#FAF7F0] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#F0D79E]/25 blur-3xl -z-0"
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-10">
        <div className="space-y-3 text-center sm:text-left">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#a18314]">
            SicaEstudio
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1C1917] tracking-tight">
            Sobre mí
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] max-w-2xl leading-relaxed">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>

        <div className="bg-white/75 backdrop-blur-xl rounded-3xl border border-white/80 ring-1 ring-[#E8DECF]/80 p-6 sm:p-10 shadow-[0_16px_48px_rgba(28,25,23,0.05)] space-y-6 text-[#57534E] text-sm sm:text-base leading-relaxed">
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus lacinia odio vitae vestibulum vestibulum. Cras venenatis euismod malesuada. Nulla facilisi. Curabitur vel turpis ac nulla ultricies placerat at non lorem. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam.
          </p>
          <p>
            Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.
          </p>
          <p>
            Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor.
          </p>

          <div className="pt-4 border-t border-[#E8DECF]/80 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#2E2825] text-[#FAF7F0] font-medium text-sm transition shadow-sm"
            >
              <MessageCircle className="w-4 h-4 text-[#DDC385]" />
              <span>Hablemos por WhatsApp</span>
            </a>
            <Link
              href="/proyectos"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-[#E8DECF] bg-[#FAF7F0] hover:bg-[#F5EFE6] text-[#1C1917] font-medium text-sm transition"
            >
              <span>Ver Proyectos</span>
              <ArrowRight className="w-4 h-4 text-[#a18314]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

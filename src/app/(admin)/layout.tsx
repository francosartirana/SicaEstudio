import { LineSpiral } from '@/components/ui/line-spiral'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen bg-[#F6F3EC] text-[#1C1917] overflow-x-hidden">
      {/* Fondo animado Line Spiral adaptado a la paleta cálida SicaEstudio */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full bg-[#F0D79E]/35 blur-3xl" />
        <div className="absolute -bottom-32 right-1/5 h-[480px] w-[480px] rounded-full bg-[#9AA484]/20 blur-3xl" />
        <LineSpiral variation="editorial" opacity={0.68} fade={0.78} speed={0.85} intro />
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  )
}

'use client'

import dynamic from 'next/dynamic'
import type { AuroraProps } from '@/components/ui/aurora'

const Aurora = dynamic(() => import('@/components/ui/aurora'), {
  ssr: false,
})

export default function AuroraLazy(props: AuroraProps) {
  return <Aurora {...props} />
}

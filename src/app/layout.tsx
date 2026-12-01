import type { Metadata } from 'next'
import Script from 'next/script'
import { Roboto, Geist_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const sceageus = localFont({
  src: '../../public/Sceageus.otf',
  variable: '--font-sceageus',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'SicaEstudio | Diseños Personalizados',
  description: 'Vidriera digital de etiquetas de vinos, álbumes de figuritas y tarjetas empresariales personalizadas.',
  icons: {
    icon: [
      { url: '/logo.jpg', type: 'image/jpeg' },
    ],
    shortcut: '/logo.jpg',
    apple: '/logo.jpg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${roboto.variable} ${geistMono.variable} ${sceageus.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F0] text-[#1C1917] selection:bg-[#F0D79E] selection:text-[#1C1917]">
        <Script id="sica-intro-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var p = new URLSearchParams(window.location.search);
                if (p.get('intro') === '1' || !sessionStorage.getItem('sica_intro_seen')) {
                  document.documentElement.classList.add('sica-intro-active');
                }
              } catch(e) {}
            })();
          `}
        </Script>
        {children}
      </body>
    </html>
  )
}

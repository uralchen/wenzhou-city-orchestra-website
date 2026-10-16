import type { Metadata } from 'next'
import { Source_Sans_3, Source_Serif_4 } from 'next/font/google'
import './globals.css'
import Providers from '../components/Providers'
import LayoutShell from '../components/LayoutShell'

const sans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const serif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '温州城交交响乐团 - 让交响乐在温州扎根',
  description: '温州城交交响乐团官方网站，专业交响乐演出，温城交乐队学院音乐教育',
  keywords: '温州城交交响乐团,交响乐,音乐教育,温城交乐队学院',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className={`${sans.variable} ${serif.variable} font-sans`}>
        <Providers>
          <LayoutShell>{children}</LayoutShell>
        </Providers>
      </body>
    </html>
  )
}

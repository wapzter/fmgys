import './globals.css'
import { Inter } from 'next/font/google'
import { Nav } from './components/nav'
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Sistema de Pedidos FMGYS',
  description: 'Sistema de Pedidos para FMGYS Ferretería',
    generator: 'v0.dev'
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Nav />
        {children}
        <Toaster />
      </body>
    </html>
  )
}


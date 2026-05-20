import './globals.css'

export const metadata = { title: 'Achados & Perdidos' }

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  )
}
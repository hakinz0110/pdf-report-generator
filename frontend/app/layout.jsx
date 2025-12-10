import './globals.css'

export const metadata = {
  title: 'PDF Report Generator',
  description: 'Generate PDF reports from your data',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

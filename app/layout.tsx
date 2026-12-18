import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Providers } from '@/client/app'

export const metadata: Metadata = {
  title: 'Личный календарь и новости',
  description: 'Привычки, календарь и новости по вашим интересам',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

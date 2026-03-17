import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Colegio de Marketing',
  description: 'Portal para el Colegio de Marketing',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased bg-[#f4f7f5] min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}

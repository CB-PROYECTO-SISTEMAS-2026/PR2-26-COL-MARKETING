'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Bell, CalendarClock, CheckCircle, User } from 'lucide-react';

interface Props {
  children: ReactNode;
}

export default function DelegadoLayout({ children }: Props) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Inicio', icon: Home, href: '/delegado/inicio' },
    { label: 'Nuevas', icon: Bell, href: '/delegado/convocatorias' },
    { label: 'Pendientes', icon: CalendarClock, href: '/delegado/defensas?tab=pendientes' },
    { label: 'Completadas', icon: CheckCircle, href: '/delegado/defensas?tab=completadas' },
    { label: 'Perfil', icon: User, href: '/delegado/perfil' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-[72px]">
      {/* Header Fijo */}
      <header className="fixed top-0 left-0 right-0 bg-[#0f2e4c] text-white z-50">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold font-sans">Colegio de Marketing</h1>
          <p className="text-xs text-blue-200 mt-0.5">Portal Delegado</p>
        </div>
      </header>

      {/* Contenedor Principal (con padding top para el header fijo) */}
      <main className="flex-1 mt-[68px] overflow-y-auto">
        <div className="max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Fija */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-pb z-50">
        <ul className="flex justify-around items-center h-[72px] px-2 max-w-md mx-auto w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (pathname.startsWith('/delegado/defensas') && item.href.includes(pathname));
            
            return (
              <li key={item.label} className="w-full">
                <Link
                  href={item.href}
                  className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                    isActive ? 'text-[#0f2e4c]' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                  <span className={`text-[10px] font-medium tracking-wide ${isActive ? 'font-semibold' : ''}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

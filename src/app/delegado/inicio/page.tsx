'use client';

import { useState } from 'react';
import { Bell, CalendarClock, CheckCircle, Calendar, Clock, MapPin } from 'lucide-react';

// Tipos para las defensas (mocks por ahora)
interface Defensa {
  id: string;
  estudiante: string;
  tema: string;
  fecha: string;
  hora: string;
  lugar: string;
  estado: 'nueva' | 'pendiente' | 'completada';
}

const mockDefensas: Defensa[] = [
  {
    id: '1',
    estudiante: 'María González Pérez',
    tema: 'Estrategias de Marketing Digital en Redes Sociales',
    fecha: '05/03/2026',
    hora: '10:00',
    lugar: 'Auditorio Principal',
    estado: 'nueva'
  },
  {
    id: '2',
    estudiante: 'Roberto Jiménez Flores',
    tema: 'Branding Personal en el Siglo XXI',
    fecha: '06/03/2026',
    hora: '09:00',
    lugar: 'Aula Magna',
    estado: 'nueva'
  }
];

export default function InicioDelegado() {
  const [activeTab, setActiveTab] = useState<'nuevas' | 'pendientes' | 'completadas'>('nuevas');

  return (
    <div className="p-4 space-y-6">
      {/* Sección de Bienvenida */}
      <section className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-[#0f2e4c]">Bienvenida/o</h2>
        <p className="text-gray-500 mt-1">Carlos Mendoza</p>
      </section>

      {/* Tarjetas de Resumen estáticas */}
      <section className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-4 flex flex-col items-center justify-center shadow-sm border border-gray-100 gap-2">
          <div className="bg-blue-50 p-2.5 rounded-full text-blue-500">
            <Bell className="w-6 h-6" />
          </div>
          <div className="text-center">
            <span className="block text-2xl font-bold text-gray-800">2</span>
            <span className="block text-xs font-medium text-gray-500 uppercase tracking-wide">Nuevas</span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 flex flex-col items-center justify-center shadow-sm border border-gray-100 gap-2">
          <div className="bg-amber-50 p-2.5 rounded-full text-amber-500">
            <CalendarClock className="w-6 h-6" />
          </div>
          <div className="text-center">
            <span className="block text-2xl font-bold text-gray-800">2</span>
            <span className="block text-xs font-medium text-gray-500 uppercase tracking-wide">Pendientes</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 flex flex-col items-center justify-center shadow-sm border border-gray-100 gap-2">
          <div className="bg-emerald-50 p-2.5 rounded-full text-emerald-500">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="text-center">
            <span className="block text-2xl font-bold text-gray-800">5</span>
            <span className="block text-xs font-medium text-gray-500 uppercase tracking-wide">Completadas</span>
          </div>
        </div>
      </section>

      {/* Selector de Pestañas (Tabs) visual */}
      <section className="bg-white rounded-full p-1 shadow-sm border border-gray-100 flex overflow-hidden">
        <button 
          onClick={() => setActiveTab('nuevas')}
          className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-full transition-all duration-200 ${
            activeTab === 'nuevas' 
              ? 'bg-[#2d5a88] text-white shadow-md' 
              : 'text-gray-500 hover:text-gray-700 bg-transparent'
          }`}
        >
          Nuevas
        </button>
        <button 
          onClick={() => setActiveTab('pendientes')}
          className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-full transition-all duration-200 ${
            activeTab === 'pendientes' 
              ? 'bg-[#2d5a88] text-white shadow-md' 
              : 'text-gray-500 hover:text-gray-700 bg-transparent'
          }`}
        >
          Pendientes
        </button>
        <button 
          onClick={() => setActiveTab('completadas')}
          className={`flex-1 py-2.5 px-4 text-sm font-semibold rounded-full transition-all duration-200 ${
            activeTab === 'completadas' 
              ? 'bg-[#2d5a88] text-white shadow-md' 
              : 'text-gray-500 hover:text-gray-700 bg-transparent'
          }`}
        >
          Completadas
        </button>
      </section>

      {/* Lista de Defensas (mostrando Nuevas como en la imagen) */}
      <section className="space-y-4 pb-4">
        {mockDefensas.map((defensa) => (
          <div key={defensa.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 text-lg mb-1">{defensa.estudiante}</h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{defensa.tema}</p>
            
            <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4">
              <div className="flex items-center text-gray-600">
                <Calendar className="w-4 h-4 mr-1.5 text-gray-400" />
                <span className="text-xs font-medium">{defensa.fecha}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Clock className="w-4 h-4 mr-1.5 text-gray-400" />
                <span className="text-xs font-medium">{defensa.hora}</span>
              </div>
              <div className="flex items-center text-gray-600 w-full mt-1">
                <MapPin className="w-4 h-4 mr-1.5 text-gray-400" />
                <span className="text-xs font-medium">{defensa.lugar}</span>
              </div>
            </div>
          </div>
        ))}
        {mockDefensas.length === 0 && (
          <div className="text-center py-10 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
            No hay defensas para mostrar
          </div>
        )}
      </section>
    </div>
  );
}

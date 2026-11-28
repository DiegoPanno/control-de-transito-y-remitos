import React from 'react';

export default function KpiCards({ kpis }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <p className="text-xs text-slate-500 font-medium">Pendientes de Remitir</p>
        <p className="text-2xl font-bold text-amber-600 mt-1">{kpis.pendientes}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <p className="text-xs text-slate-500 font-medium">En Tránsito (Esperando OK)</p>
        <p className="text-2xl font-bold text-blue-600 mt-1">{kpis.enTransito}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border border-red-200">
        <p className="text-xs text-red-600 font-semibold">Alerta Auditoría (&gt;24hs sin OK)</p>
        <p className="text-2xl font-bold text-red-600 mt-1">{kpis.demorados}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <p className="text-xs text-slate-500 font-medium">Recibidos OK / Correo</p>
        <p className="text-2xl font-bold text-emerald-600 mt-1">{kpis.listosRetiro}</p>
      </div>
    </div>
  );
}
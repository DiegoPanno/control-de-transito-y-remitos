import React from 'react';
import { SUCURSALES_DATA, DESTINO_DOMICILIO, formatSucursalLabel } from '../data/sucursales';

export default function FilterBar({
  busqueda,
  setBusqueda,
  filtroLocalidad,
  setFiltroLocalidad,
  filtroSucursal,
  setFiltroSucursal,
  filtroTransporte,
  setFiltroTransporte,
  filtroEstado,
  setFiltroEstado,
  vista,
  onExportarCSV,
}) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-wrap gap-3 items-center">
      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por Venta, NV, Remito, Cliente, Flexit o Sucursal..."
        className="flex-1 min-w-[200px] border border-slate-300 rounded px-3 py-2 text-sm"
      />
      <select
        value={filtroLocalidad}
        onChange={(e) => {
          setFiltroLocalidad(e.target.value);
          setFiltroSucursal('TODAS');
        }}
        className="border border-slate-300 rounded px-3 py-2 text-sm bg-white"
      >
        <option value="TODAS">Todas las zonas (MDP / AMBA / Interior)</option>
        <option value="Mar del Plata">Mar del Plata</option>
        <option value="AMBA">AMBA</option>
        <option value="Interior">Interior</option>
      </select>
      <select
        value={filtroSucursal}
        onChange={(e) => setFiltroSucursal(e.target.value)}
        className="border border-slate-300 rounded px-3 py-2 text-sm bg-white max-w-[240px]"
      >
        <option value="TODAS">Todas las sucursales / destinos</option>
        <option value={DESTINO_DOMICILIO}>{DESTINO_DOMICILIO}</option>
        {SUCURSALES_DATA.filter(
          (s) => filtroLocalidad === 'TODAS' || s.localidad === filtroLocalidad
        ).map((s) => {
          const lbl = formatSucursalLabel(s);
          return (
            <option key={s.codigo} value={lbl}>
              {lbl}
            </option>
          );
        })}
      </select>
      <select
        value={filtroTransporte}
        onChange={(e) => setFiltroTransporte(e.target.value)}
        className="border border-slate-300 rounded px-3 py-2 text-sm bg-white"
      >
        <option value="TODOS">Todos los transportes</option>
        <option value="EXTERNA">🚚 Logística Tercerizada</option>
        <option value="PROPIO">Reparto Propio Ámbito</option>
      </select>
      <select
        value={filtroEstado}
        onChange={(e) => setFiltroEstado(e.target.value)}
        className="border border-slate-300 rounded px-3 py-2 text-sm bg-white"
      >
        <option value="ACTIVOS">Solo Activos (Pendientes / Tránsito / OK)</option>
        <option value="TODOS">Todos los estados (Historial completo)</option>
        <option value="PENDIENTE">Pendiente de Remitir</option>
        <option value="EN_TRANSITO">En Tránsito (Sin OK)</option>
        <option value="RECIBIDO_OK">Recibido OK / Entregado Correo</option>
        <option value="ENTREGADO">Entregados al Cliente</option>
        <option value="RETIRADO_ORIGEN">Retirados en Origen</option>
      </select>
      {vista === 'REGISTRO' && (
        <button
          onClick={onExportarCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded shadow-sm"
        >
          ⬇ Exportar Excel (CSV)
        </button>
      )}
    </div>
  );
}
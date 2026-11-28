import React from 'react';
import { SUCURSALES_DATA, formatSucursalLabel } from '../data/sucursales';

const SECTORES_BASE = [
  'E-commerce',
  'Depósito Mar del Plata [640]',
  'Depósito Garín [600]',
  'Depo Interior Tandil [630]',
  'Administración / Auditoría',
];

export default function Header({
  vista,
  setVista,
  setFiltroEstado,
  totalMovimientos,
  sectorActivo,
  setSectorActivo,
  mostrarConfig,
  setMostrarConfig,
  apiUrl,
  setApiUrl,
  guardarUrlApi,
  cargarDatos,
  cargando,
  abrirNuevoModal,
}) {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 shadow-sm">
      {/* Fila principal: marca + acciones clave */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="bg-amber-500 text-slate-950 font-bold text-[11px] px-2 py-0.5 rounded shrink-0">
            PINTURERÍAS ÁMBITO
          </span>
          <div className="min-w-0">
            <h1 className="text-base font-bold tracking-tight truncate">
              Control de Tránsito y Remitos
            </h1>
            <p className="text-[11px] text-slate-400 truncate hidden sm:block">
              Web · Bapro · Tel · WSP · MeLi — Nota de Venta, Remito y Transporte
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMostrarConfig(!mostrarConfig)}
            className="text-xs px-2.5 py-1.5 rounded-md border border-emerald-500/40 bg-emerald-950/50 text-emerald-300 font-medium hover:bg-emerald-900/50 transition"
            title="Configurar URL de Google Apps Script"
          >
            ● Sheets OK
          </button>
          <button
            type="button"
            onClick={cargarDatos}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-md border border-slate-700 transition"
          >
            {cargando ? 'Actualizando...' : '↻ Actualizar'}
          </button>
          <button
            type="button"
            onClick={abrirNuevoModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-md shadow-sm transition"
          >
            + Nueva Venta / Pedido
          </button>
        </div>
      </div>

      {/* Sub-barra limpia: Sector/Sucursal activo + Selector de vista */}
      <div className="bg-slate-950/70 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Operando como:</span>
            <select
              value={sectorActivo || ''}
              onChange={(e) => setSectorActivo(e.target.value)}
              className="bg-slate-900 text-amber-300 font-semibold border border-slate-700 rounded-md px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
              title="Queda asentado al editar o cambiar estados"
            >
              <option value="">-- Seleccionar sector o sucursal --</option>
              <optgroup label="Sectores">
                {SECTORES_BASE.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Sucursales y Depósitos">
                {SUCURSALES_DATA.map((s) => {
                  const lbl = formatSucursalLabel(s);
                  return (
                    <option key={s.codigo} value={lbl}>
                      {lbl}
                    </option>
                  );
                })}
              </optgroup>
            </select>
          </div>

          <div className="bg-slate-900 p-0.5 rounded-md border border-slate-800 flex">
            <button
              type="button"
              onClick={() => setVista('TARJETAS')}
              className={`px-3 py-1 rounded font-medium transition ${
                vista === 'TARJETAS'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Vista Operativa
            </button>
            <button
              type="button"
              onClick={() => {
                setVista('REGISTRO');
                setFiltroEstado('TODOS');
              }}
              className={`px-3 py-1 rounded font-medium transition ${
                vista === 'REGISTRO'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Registro Completo ({totalMovimientos})
            </button>
          </div>
        </div>
      </div>

      {mostrarConfig && (
        <form
          onSubmit={guardarUrlApi}
          className="bg-slate-800 border-t border-slate-700 px-4 py-3 max-w-7xl mx-auto flex flex-wrap items-center gap-3"
        >
          <label className="text-xs text-slate-300 font-medium">
            URL Web App Google Apps Script (/exec):
          </label>
          <input
            type="url"
            value={apiUrl}
            onChange={(e) => setApiUrl(e.target.value)}
            className="flex-1 min-w-[280px] bg-slate-900 border border-slate-600 rounded px-3 py-1.5 text-xs text-white"
          />
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-1.5 rounded"
          >
            Guardar Conexión
          </button>
        </form>
      )}
    </header>
  );
}
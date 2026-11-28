import React from 'react';

export default function Header({
  vista,
  setVista,
  setFiltroEstado,
  totalMovimientos,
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
    <header className="bg-slate-900 text-white shadow">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-slate-950 font-bold text-xs px-2 py-0.5 rounded">
              PINTURERÍAS ÁMBITO
            </span>
            <h1 className="text-lg font-bold tracking-tight">Control de Tránsito y Remitos</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Trazabilidad Venta (Web / Bapro / Tel / WSP / MeLi) + Nota de Venta + Remito + Transporte
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-800 p-1 rounded-lg border border-slate-700 flex text-xs">
            <button
              onClick={() => setVista('TARJETAS')}
              className={`px-3 py-1.5 rounded font-medium transition ${
                vista === 'TARJETAS'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Vista Operativa
            </button>
            <button
              onClick={() => {
                setVista('REGISTRO');
                setFiltroEstado('TODOS');
              }}
              className={`px-3 py-1.5 rounded font-medium transition ${
                vista === 'REGISTRO'
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Registro Completo ({totalMovimientos})
            </button>
          </div>

          <button
            onClick={() => setMostrarConfig(!mostrarConfig)}
            className="text-xs px-3 py-2 rounded border font-medium bg-emerald-950/60 border-emerald-600 text-emerald-300"
          >
            ● Sheets OK
          </button>
          <button
            onClick={cargarDatos}
            className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-2 rounded border border-slate-700"
          >
            {cargando ? 'Actualizando...' : '↻ Actualizar'}
          </button>
          <button
            onClick={abrirNuevoModal}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm px-4 py-2 rounded shadow"
          >
            + Nueva Venta / Pedido
          </button>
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

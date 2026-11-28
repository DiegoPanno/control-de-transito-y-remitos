import React from 'react';
import { ESTADOS_CONFIG } from '../data/sucursales';
import {
  formatearFechaVisual,
  esDemorado24hs,
  getSucursalInfo,
  extraerInfoLogisticaExterna,
} from '../utils/formatters';

export default function MovimientoCard({ item, esDuplicada, onEditar, onAccion }) {
  if (!item || typeof item !== 'object') return null;

  const est = ESTADOS_CONFIG[item.Estado] || ESTADOS_CONFIG.PENDIENTE;
  const demorado = esDemorado24hs(item.Fecha_Despacho, item.Estado);
  const destInfo = getSucursalInfo(item.Destino);
  const logExt = extraerInfoLogisticaExterna(item);

  const labelEstado =
    item.Estado === 'RECIBIDO_OK' && logExt.esExterna
      ? 'Entregado a Transporte (En viaje al cliente)'
      : est.label;

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border p-4 transition ${
        esDuplicada || demorado ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 flex-1 min-w-[280px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-base text-slate-900">
              {item.Nro_Venta_Web || 'Sin número de venta'}
            </span>
            <span
              className={`text-xs font-mono border px-2 py-0.5 rounded ${
                esDuplicada
                  ? 'bg-red-100 text-red-900 border-red-400 font-bold'
                  : 'bg-slate-100 border-slate-300'
              }`}
            >
              NV: {item.Nro_NP_ERP || 'Pendiente'}
            </span>
            {esDuplicada && (
              <span className="text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded">
                ⚠ NV DUPLICADA
              </span>
            )}
            {item.Nro_Remito ? (
              <span className="text-xs font-mono bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded font-semibold">
                Remito: {item.Nro_Remito}
              </span>
            ) : (
              <span className="text-xs font-mono bg-slate-50 text-slate-400 border border-dashed border-slate-300 px-2 py-0.5 rounded">
                Sin Remito aún
              </span>
            )}
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${est.badge}`}>
              {labelEstado}
            </span>
            {logExt.esExterna && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                🚚 Logística Externa{logExt.detalle ? `: ${logExt.detalle}` : ''}
              </span>
            )}
            {demorado && (
              <span className="text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded">
                ⚠ +24HS SIN OK DE LLEGADA
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-slate-800">
            Cliente: <span className="font-semibold">{item.Cliente || 'Sin cliente'}</span> —{' '}
            <span className="text-slate-600">
              ({item.Cantidad_Bultos || 1} unid.) {item.Detalle_Producto || ''}
            </span>
          </p>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
            <span>
              Origen: <strong className="text-slate-700">{item.Origen || '-'}</strong>
            </span>
            <span>→</span>
            <span>
              Destino: <strong className="text-slate-700">{item.Destino || '-'}</strong>
            </span>
            {destInfo && (destInfo.tel || destInfo.mail) && (
              <span className="text-slate-400">
                ({[destInfo.tel, destInfo.mail].filter(Boolean).join(' · ')})
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 text-xs pt-0.5 text-slate-500">
            {item.Fecha_Carga && <span>Cargado: {formatearFechaVisual(item.Fecha_Carga)}</span>}
            {item.Fecha_Despacho && (
              <span>
                | Despachado: {formatearFechaVisual(item.Fecha_Despacho)} (
                {item.Usuario_Despacho || '-'})
              </span>
            )}
            {item.Fecha_OK_Llegada && (
              <span className="text-emerald-700 font-medium">
                | ✓ {logExt.esExterna ? 'Entregado a Transporte' : 'OK Recepción'}:{' '}
                {formatearFechaVisual(item.Fecha_OK_Llegada)} ({item.Usuario_Recepcion || '-'})
              </span>
            )}
          </div>

          {item.Observaciones && (
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-2">
              <strong>Obs:</strong> {item.Observaciones}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={() => onEditar(item)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-medium px-3 py-2 rounded"
          >
            ✎ Editar
          </button>

          {item.Estado === 'PENDIENTE' && (
            <>
              <button
                onClick={() => onAccion(item, 'EN_TRANSITO')}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded shadow-sm"
              >
                Cargar Remito y Despachar
              </button>
              <button
                onClick={() => onAccion(item, 'RETIRADO_ORIGEN')}
                className="bg-purple-100 hover:bg-purple-200 text-purple-800 border border-purple-300 text-xs font-semibold px-3 py-2 rounded"
              >
                Cliente Retiró Antes (Bloquear)
              </button>
            </>
          )}

          {item.Estado === 'EN_TRANSITO' && (
            <button
              onClick={() => onAccion(item, 'RECIBIDO_OK')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded shadow-sm"
            >
              {logExt.esExterna
                ? '✓ Confirmar Entregado a Transporte'
                : '✓ Dar OK de Llegada en Sucursal'}
            </button>
          )}

          {item.Estado === 'RECIBIDO_OK' && (
            <button
              onClick={() => onAccion(item, 'ENTREGADO')}
              className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded"
            >
              Marcar Entregado al Cliente
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
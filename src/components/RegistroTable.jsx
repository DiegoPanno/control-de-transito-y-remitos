import React from 'react';
import { ESTADOS_CONFIG } from '../data/sucursales';
import {
  formatearFechaVisual,
  extraerInfoLogisticaExterna,
  normalizarClaveNV,
} from '../utils/formatters';

export default function RegistroTable({ filtrados, nvsDuplicadas, onEditar }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-900 text-slate-200 border-b border-slate-700">
            <th className="py-3 px-3 font-semibold">Fecha Carga</th>
            <th className="py-3 px-3 font-semibold">Canal / Venta</th>
            <th className="py-3 px-3 font-semibold">Nota Venta (NV)</th>
            <th className="py-3 px-3 font-semibold">Cliente</th>
            <th className="py-3 px-3 font-semibold">Detalle / Unid.</th>
            <th className="py-3 px-3 font-semibold">Origen → Destino</th>
            <th className="py-3 px-3 font-semibold">Transporte</th>
            <th className="py-3 px-3 font-semibold">Remito</th>
            <th className="py-3 px-3 font-semibold">Despacho</th>
            <th className="py-3 px-3 font-semibold">OK Recepción</th>
            <th className="py-3 px-3 font-semibold">Estado</th>
            <th className="py-3 px-3 font-semibold">Acción</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {filtrados.length === 0 ? (
            <tr>
              <td colSpan={12} className="py-8 text-center text-slate-500">
                No hay registros para mostrar con los filtros actuales.
              </td>
            </tr>
          ) : (
            filtrados.map((item) => {
              const est = ESTADOS_CONFIG[item.Estado] || ESTADOS_CONFIG.PENDIENTE;
              const logExt = extraerInfoLogisticaExterna(item);
              const esDuplicada = nvsDuplicadas?.has(normalizarClaveNV(item.Nro_NP_ERP));

              return (
                <tr
                  key={item.ID_Unico}
                  className={esDuplicada ? 'bg-red-50/70 hover:bg-red-50' : 'hover:bg-slate-50'}
                >
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500">
                    {formatearFechaVisual(item.Fecha_Carga)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    {item.Nro_Venta_Web}
                  </td>
                  <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                    <span className={esDuplicada ? 'text-red-700 font-bold' : 'text-slate-700'}>
                      {item.Nro_NP_ERP || '-'}
                    </span>
                    {esDuplicada && (
                      <span className="ml-1.5 text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded">
                        DUPLICADA
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-800">{item.Cliente}</td>
                  <td className="py-2.5 px-3 max-w-[200px] truncate" title={item.Detalle_Producto}>
                    <strong>({item.Cantidad_Bultos})</strong> {item.Detalle_Producto}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    <div className="whitespace-nowrap">{item.Origen}</div>
                    <div className="text-slate-900 font-medium whitespace-nowrap">
                      → {item.Destino}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {logExt.esExterna ? (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                        🚚 Externa{logExt.detalle ? ` (${logExt.detalle})` : ''}
                      </span>
                    ) : (
                      <span className="text-slate-500">Propio Ámbito</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-blue-700 whitespace-nowrap">
                    {item.Nro_Remito || '-'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500">
                    {item.Fecha_Despacho
                      ? `${formatearFechaVisual(item.Fecha_Despacho)} (${item.Usuario_Despacho})`
                      : '-'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-emerald-700 font-medium">
                    {item.Fecha_OK_Llegada
                      ? `${formatearFechaVisual(item.Fecha_OK_Llegada)} (${item.Usuario_Recepcion})`
                      : '-'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${est.badge}`}>
                      {est.label}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <button
                      onClick={() => onEditar(item)}
                      className="text-blue-600 hover:text-blue-800 underline font-medium"
                    >
                      ✎ Editar
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
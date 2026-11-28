import React, { useState } from 'react';
import { extraerInfoLogisticaExterna } from '../utils/formatters';

export default function ModalAccionEstado({
  accionModal,
  sectorActivo = '',
  onClose,
  onConfirmar,
  guardando,
}) {
  const item = accionModal?.item;
  const nuevoEstado = accionModal?.nuevoEstado || 'EN_TRANSITO';

  if (!item || typeof item !== 'object') return null;

  const logExt = extraerInfoLogisticaExterna(item);

  const [nroRemitoInput, setNroRemitoInput] = useState(item.Nro_Remito || '');
  const [usuarioInput, setUsuarioInput] = useState(sectorActivo);
  const [tipoTransporte, setTipoTransporte] = useState(logExt.esExterna ? 'EXTERNA' : 'PROPIO');
  const [detalleTransporte, setDetalleTransporte] = useState(logExt.detalle);
  const [obsInput, setObsInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    let obsFinal = obsInput.trim();
    if (nuevoEstado === 'EN_TRANSITO' && tipoTransporte === 'EXTERNA' && !logExt.esExterna) {
      const tag = `[Logística Externa${detalleTransporte.trim() ? `: ${detalleTransporte.trim()}` : ''}]`;
      obsFinal = [tag, obsFinal].filter(Boolean).join(' - ');
    }

    onConfirmar({
      idUnico: item.ID_Unico,
      nuevoEstado,
      nroRemito: nroRemitoInput,
      usuario: usuarioInput,
      observaciones: obsFinal,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"
      >
        <h2 className="text-lg font-bold text-slate-900">
          {nuevoEstado === 'EN_TRANSITO' && 'Despachar Mercadería'}
          {nuevoEstado === 'RECIBIDO_OK' && 'Confirmar OK de Recepción / Transporte'}
          {nuevoEstado === 'ENTREGADO' && 'Confirmar Entrega al Cliente'}
          {nuevoEstado === 'RETIRADO_ORIGEN' && 'Bloquear por Retiro Anticipado'}
        </h2>
        <p className="text-xs text-slate-500">
          Pedido <strong>{item.Nro_Venta_Web || 'Sin número'}</strong> (
          {item.Cliente || 'Sin cliente'}) — {item.Cantidad_Bultos || 1}x{' '}
          {item.Detalle_Producto || ''}
        </p>

        {nuevoEstado === 'EN_TRANSITO' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                N° de Remito Interno (ERP) *
              </label>
              <input
                required
                type="text"
                placeholder="REM-001895"
                value={nroRemitoInput}
                onChange={(e) => setNroRemitoInput(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                ¿Cómo se despacha? *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTipoTransporte('PROPIO')}
                  className={`py-2 px-3 rounded text-xs font-semibold border transition ${
                    tipoTransporte === 'PROPIO'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Reparto Propio Ámbito
                </button>
                <button
                  type="button"
                  onClick={() => setTipoTransporte('EXTERNA')}
                  className={`py-2 px-3 rounded text-xs font-semibold border transition ${
                    tipoTransporte === 'EXTERNA'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  🚚 Logística Externa
                </button>
              </div>
            </div>

            {tipoTransporte === 'EXTERNA' && (
              <div>
                <label className="block text-xs font-semibold text-indigo-800 mb-1">
                  Empresa de Logística / Expreso / N° Guía *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Ej: FLEXIT / AMBAFLEX / CORREO ARGENTINO"
                  value={detalleTransporte}
                  onChange={(e) => setDetalleTransporte(e.target.value)}
                  className="w-full border border-indigo-300 bg-indigo-50/40 rounded px-3 py-2 text-sm"
                />
              </div>
            )}
          </>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Sector o Sucursal Responsable *
          </label>
          <input
            required
            type="text"
            placeholder="Ej: Depósito MDP / Sucursal Alberti"
            value={usuarioInput}
            onChange={(e) => setUsuarioInput(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Observación / Detalle de bultos
          </label>
          <input
            type="text"
            placeholder="Ej: Retiró chofer de AmbaFlex 4 latas de 20L"
            value={obsInput}
            onChange={(e) => setObsInput(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 py-2 rounded text-sm"
          >
            {guardando ? 'Registrando...' : 'Confirmar'}
          </button>
        </div>
      </form>
    </div>
  );
}
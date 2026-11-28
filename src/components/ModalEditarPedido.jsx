import React, { useState, useEffect } from 'react';
import {
  CANALES_VENTA,
  SUCURSALES_DATA,
  DESTINO_DOMICILIO,
  formatSucursalLabel,
} from '../data/sucursales';
import {
  separarCanalYNumero,
  extraerInfoLogisticaExterna,
  limpiarTagLogisticaObs,
} from '../utils/formatters';

export default function ModalEditarPedido({
  item,
  sectorActivo = '',
  onClose,
  onGuardar,
  guardando,
}) {
  const [editCanal, setEditCanal] = useState('WEB');
  const [editTipoTransporte, setEditTipoTransporte] = useState('PROPIO');
  const [editDetalleTransporte, setEditDetalleTransporte] = useState('');
  const [sectorEditor, setSectorEditor] = useState(sectorActivo || '');
  const [editForm, setEditForm] = useState({
    nroVentaWeb: '',
    nroNpErp: '',
    cliente: '',
    detalleProducto: '',
    cantidadBultos: 1,
    origen: '[640] Depósito Mar del Plata (Mar del Plata)',
    destino: '[804] Alberti (Mar del Plata)',
    nroRemito: '',
    observaciones: '',
  });

  useEffect(() => {
    if (!item || typeof item !== 'object') return;

    const rawVenta = typeof item.Nro_Venta_Web === 'string' ? item.Nro_Venta_Web : '';
    const { canal, numero } = separarCanalYNumero(rawVenta);
    const logExt = extraerInfoLogisticaExterna(item);

    setEditCanal(canal || 'WEB');
    setEditTipoTransporte(logExt?.esExterna ? 'EXTERNA' : 'PROPIO');
    setEditDetalleTransporte(logExt?.detalle || '');
    setSectorEditor(sectorActivo || '');
    setEditForm({
      nroVentaWeb: numero || '',
      nroNpErp: item.Nro_NP_ERP || '',
      cliente: item.Cliente || '',
      detalleProducto: item.Detalle_Producto || '',
      cantidadBultos: Number(item.Cantidad_Bultos) || 1,
      origen: item.Origen || '[640] Depósito Mar del Plata (Mar del Plata)',
      destino: item.Destino || '[804] Alberti (Mar del Plata)',
      nroRemito: item.Nro_Remito || '',
      observaciones: limpiarTagLogisticaObs(item.Observaciones || ''),
    });
  }, [item, sectorActivo]);

  if (!item || typeof item !== 'object') {
    return null;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const refCompleta = editForm.nroVentaWeb.trim()
      ? `${editCanal}: ${editForm.nroVentaWeb.trim()}`
      : `${editCanal}: S/N`;

    const esRetiroDeposito =
      editForm.destino.includes('[640]') ||
      editForm.destino.includes('[600]') ||
      editForm.destino.includes('[630]');

    const tagLogistica =
      editTipoTransporte === 'EXTERNA' && !esRetiroDeposito
        ? `[Logística Externa${
            editDetalleTransporte.trim() ? `: ${editDetalleTransporte.trim()}` : ''
          }]`
        : '';

    const fechaHora = new Date().toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const selloEdicion = sectorEditor.trim()
      ? `[Editado por ${sectorEditor.trim()} · ${fechaHora}]`
      : `[Editado · ${fechaHora}]`;

    const obsConTransporte = [
      editForm.observaciones.trim(),
      tagLogistica,
      selloEdicion,
    ]
      .filter(Boolean)
      .join(' | ');

    onGuardar({
      idUnico: item.ID_Unico || '',
      ...editForm,
      nroVentaWeb: refCompleta,
      observaciones: obsConTransporte,
    });
  };

  const editCanalObj = CANALES_VENTA.find((c) => c.id === editCanal) || CANALES_VENTA[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl my-8"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900">Editar Datos del Registro</h2>
          <p className="text-xs text-slate-500">
            Quedará asentado en observaciones qué sector o sucursal realizó la modificación.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Sector o Sucursal que edita *
          </label>
          <input
            required
            type="text"
            placeholder="Ej: E-commerce / Depósito Garín / Sucursal Alberti"
            value={sectorEditor}
            onChange={(e) => setSectorEditor(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-amber-50/40"
          />
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Canal Venta *
            </label>
            <select
              value={editCanal}
              onChange={(e) => setEditCanal(e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-2 text-sm bg-white"
            >
              {CANALES_VENTA.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Venta (N° / ID / Tel) *
            </label>
            <input
              required
              type="text"
              placeholder={editCanalObj.placeholder}
              value={editForm.nroVentaWeb}
              onChange={(e) =>
                setEditForm({ ...editForm, nroVentaWeb: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              N° Nota de Venta (NV)
            </label>
            <input
              type="text"
              value={editForm.nroNpErp}
              onChange={(e) =>
                setEditForm({ ...editForm, nroNpErp: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Cliente *
            </label>
            <input
              required
              type="text"
              value={editForm.cliente}
              onChange={(e) =>
                setEditForm({ ...editForm, cliente: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              N° Remito Interno
            </label>
            <input
              type="text"
              placeholder="REM-001895"
              value={editForm.nroRemito}
              onChange={(e) =>
                setEditForm({ ...editForm, nroRemito: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Medio de Transporte
            </label>
            <select
              value={editTipoTransporte}
              onChange={(e) => setEditTipoTransporte(e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-2 text-sm bg-white"
            >
              <option value="PROPIO">Reparto Propio Ámbito</option>
              <option value="EXTERNA">🚚 Logística Tercerizada / Expreso</option>
            </select>
          </div>
          {editTipoTransporte === 'EXTERNA' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Expreso / Transporte / N° Guía
              </label>
              <input
                type="text"
                placeholder="Ej: FLEXIT / AMBAFLEX / CORREO ARGENTINO"
                value={editDetalleTransporte}
                onChange={(e) => setEditDetalleTransporte(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Detalle de Artículos / Latas *
            </label>
            <textarea
              required
              rows={2}
              value={editForm.detalleProducto}
              onChange={(e) =>
                setEditForm({ ...editForm, detalleProducto: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Total Unid. *
            </label>
            <input
              required
              type="number"
              min="1"
              value={editForm.cantidadBultos}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  cantidadBultos: Number(e.target.value),
                })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Sale desde (Origen)
            </label>
            <select
              value={editForm.origen}
              onChange={(e) =>
                setEditForm({ ...editForm, origen: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white"
            >
              {['Depósito', 'Mar del Plata', 'AMBA', 'Interior'].map((grupo) => (
                <optgroup key={grupo} label={grupo}>
                  {SUCURSALES_DATA.filter((s) =>
                    grupo === 'Depósito'
                      ? s.zona === 'Depósito' || s.codigo === '630'
                      : s.localidad === grupo &&
                        s.zona !== 'Depósito' &&
                        s.codigo !== '630'
                  ).map((s) => {
                    const lbl = formatSucursalLabel(s);
                    return (
                      <option key={s.codigo} value={lbl}>
                        {lbl}
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Va hacia (Destino)
            </label>
            <select
              value={editForm.destino}
              onChange={(e) =>
                setEditForm({ ...editForm, destino: e.target.value })
              }
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white"
            >
              <optgroup label="Retiro en Depósito (Manual)">
                {SUCURSALES_DATA.filter(
                  (s) => s.zona === 'Depósito' || s.codigo === '630'
                ).map((s) => {
                  const lbl = formatSucursalLabel(s);
                  return (
                    <option key={`ret-${s.codigo}`} value={lbl}>
                      Retiro en {lbl}
                    </option>
                  );
                })}
              </optgroup>
              <optgroup label="Envío Directo">
                <option value={DESTINO_DOMICILIO}>{DESTINO_DOMICILIO}</option>
              </optgroup>
              {['Mar del Plata', 'AMBA', 'Interior'].map((grupo) => (
                <optgroup key={grupo} label={grupo}>
                  {SUCURSALES_DATA.filter(
                    (s) =>
                      s.localidad === grupo &&
                      s.zona !== 'Depósito' &&
                      s.codigo !== '630'
                  ).map((s) => {
                    const lbl = formatSucursalLabel(s);
                    return (
                      <option key={s.codigo} value={lbl}>
                        {lbl}
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Observaciones
          </label>
          <input
            type="text"
            value={editForm.observaciones}
            onChange={(e) =>
              setEditForm({ ...editForm, observaciones: e.target.value })
            }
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
            {guardando ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}
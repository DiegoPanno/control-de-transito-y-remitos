import React, { useState, useMemo } from 'react';
import {
  CANALES_VENTA,
  SUCURSALES_DATA,
  DESTINO_DOMICILIO,
  ESTADOS_CONFIG,
  formatSucursalLabel,
} from '../data/sucursales';
import { procesarArchivosPdf } from '../utils/pdfParsers';
import { normalizarClaveNV, formatearFechaVisual } from '../utils/formatters';

export default function ModalNuevoPedido({ onClose, onGuardar, guardando, movimientos = [] }) {
  const [leyendoPdf, setLeyendoPdf] = useState(false);
  const [archivosLeidos, setArchivosLeidos] = useState([]);
  const [canalVenta, setCanalVenta] = useState('WEB');
  const [tipoTransporte, setTipoTransporte] = useState('PROPIO');
  const [detalleTransporte, setDetalleTransporte] = useState('');

  const [form, setForm] = useState({
    nroVentaWeb: '',
    cliente: '',
    detalleProducto: '',
    cantidadBultos: 1,
    nroNpErp: '',
    origen: '[640] Depósito Mar del Plata (Mar del Plata)',
    destino: '[804] Alberti (Mar del Plata)',
    observaciones: '',
  });

  // Busca en tiempo real si la NV o el N° de Venta ya existen
  const duplicadosDetectados = useMemo(() => {
    const claveNvActual = normalizarClaveNV(form.nroNpErp);
    const nroVentaActual = form.nroVentaWeb.trim().toUpperCase();

    return movimientos.filter((m) => {
      const claveNvExistente = normalizarClaveNV(m.Nro_NP_ERP);
      const coincideNV = claveNvActual && claveNvExistente && claveNvActual === claveNvExistente;

      const ventaExistente = String(m.Nro_Venta_Web || '').toUpperCase();
      const coincideVenta =
        nroVentaActual.length >= 4 &&
        !nroVentaActual.startsWith('S/N') &&
        ventaExistente.includes(nroVentaActual);

      return coincideNV || coincideVenta;
    });
  }, [form.nroNpErp, form.nroVentaWeb, movimientos]);

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setLeyendoPdf(true);
    try {
      const parsed = await procesarArchivosPdf(Array.from(fileList));
      setArchivosLeidos((prev) => [...new Set([...prev, ...parsed.archivosLeidos])]);

      if (parsed.canalDetectado) setCanalVenta(parsed.canalDetectado);

      if (parsed.retiraEnDeposito) {
        const depDestino =
          parsed.destino || parsed.origen || '[640] Depósito Mar del Plata (Mar del Plata)';
        setTipoTransporte('PROPIO');
        setDetalleTransporte('');
        setForm((prev) => ({
          ...prev,
          nroVentaWeb: parsed.nroVenta || prev.nroVentaWeb,
          nroNpErp: parsed.nroNV || prev.nroNpErp,
          cliente: parsed.cliente || prev.cliente,
          detalleProducto: parsed.detalleProducto || prev.detalleProducto,
          cantidadBultos: parsed.cantidadBultos || prev.cantidadBultos,
          origen: parsed.origen || depDestino,
          destino: depDestino,
          observaciones:
            parsed.observaciones.length > 0
              ? [prev.observaciones, ...parsed.observaciones].filter(Boolean).join(' | ')
              : prev.observaciones,
        }));
        return;
      }

      if (parsed.esLogisticaExterna) {
        setTipoTransporte('EXTERNA');
        setDetalleTransporte(parsed.detalleTransporte || 'FLEXIT');
      }

      setForm((prev) => {
        let siguienteDestino = parsed.destino || prev.destino;
        if (!parsed.destino && !parsed.esLogisticaExterna && prev.destino === DESTINO_DOMICILIO) {
          siguienteDestino = '[804] Alberti (Mar del Plata)';
        }
        return {
          ...prev,
          nroVentaWeb: parsed.nroVenta || prev.nroVentaWeb,
          nroNpErp: parsed.nroNV || prev.nroNpErp,
          cliente: parsed.cliente || prev.cliente,
          detalleProducto: parsed.detalleProducto || prev.detalleProducto,
          cantidadBultos: parsed.cantidadBultos || prev.cantidadBultos,
          origen: parsed.origen || prev.origen,
          destino: siguienteDestino,
          observaciones:
            parsed.observaciones.length > 0
              ? [prev.observaciones, ...parsed.observaciones].filter(Boolean).join(' | ')
              : prev.observaciones,
        };
      });
    } catch (err) {
      console.error('Error leyendo PDFs:', err);
      alert('No se pudo leer alguno de los PDFs. Podés completar los datos manualmente.');
    } finally {
      setLeyendoPdf(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (duplicadosDetectados.length > 0) {
      const primero = duplicadosDetectados[0];
      const confirmar = window.confirm(
        `⚠ ATENCIÓN: Ya existe ${duplicadosDetectados.length} registro(s) con esta Nota de Venta o N° de Venta:\n\n` +
          `• ${primero.Nro_Venta_Web} | NV: ${primero.Nro_NP_ERP || 'S/N'} | Cliente: ${primero.Cliente}\n` +
          `• Estado actual: ${ESTADOS_CONFIG[primero.Estado]?.label || primero.Estado} (${primero.Destino})\n\n` +
          `¿Estás seguro de que querés cargarlo igual como un nuevo registro?`
      );
      if (!confirmar) return;
    }

    const refCompleta = form.nroVentaWeb.trim()
      ? `${canalVenta}: ${form.nroVentaWeb.trim()}`
      : `${canalVenta}: S/N`;

    const esRetiroDeposito =
      form.destino.includes('[640]') ||
      form.destino.includes('[600]') ||
      form.destino.includes('[630]');

    const tagLogistica =
      tipoTransporte === 'EXTERNA' && !esRetiroDeposito
        ? `[Logística Externa${detalleTransporte.trim() ? `: ${detalleTransporte.trim()}` : ''}]`
        : '';
    const obsFinal = [form.observaciones.trim(), tagLogistica].filter(Boolean).join(' | ');

    onGuardar({
      ...form,
      nroVentaWeb: refCompleta,
      observaciones: obsFinal,
    });
  };

  const canalActualObj = CANALES_VENTA.find((c) => c.id === canalVenta) || CANALES_VENTA[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl my-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Registrar Venta / Nota de Venta</h2>
          <span className="text-[11px] bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded font-medium">
            PDF Presea + Etiqueta Flexit
          </span>
        </div>

        {/* Zona de carga múltiple (NV + Etiqueta logística) */}
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
          className="block border-2 border-dashed border-amber-400 bg-amber-50/60 hover:bg-amber-50 rounded-lg p-3 text-center cursor-pointer transition"
        >
          <input
            type="file"
            multiple
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <p className="text-xs font-semibold text-amber-900">
            {leyendoPdf
              ? '⏳ Procesando archivos PDF...'
              : archivosLeidos.length > 0
              ? `✅ Cargados: ${archivosLeidos.join(' + ')} (clic para sumar otro PDF)`
              : '📄 Subí o arrastrá acá la Nota de Venta (Presea) y/o Etiqueta Flexit (juntos o por separado)'}
          </p>
          <p className="text-[11px] text-amber-700 mt-0.5">
            Detecta automáticamente Venta Web, NV, Cliente, Artículos, Retiro en Depósito y Logística Externa
          </p>
        </label>

        {/* ALERTA DE NOTA DE VENTA / VENTA REPETIDA */}
        {duplicadosDetectados.length > 0 && (
          <div className="bg-red-50 border-2 border-red-400 rounded-lg p-3 space-y-1.5">
            <p className="text-xs font-bold text-red-800 flex items-center gap-1.5">
              <span>🚨 ALERTA: NOTA DE VENTA O PEDIDO REPETIDO</span>
            </p>
            <p className="text-[11px] text-red-700">
              Ya existe{' '}
              {duplicadosDetectados.length === 1
                ? 'un registro cargado'
                : `${duplicadosDetectados.length} registros cargados`}{' '}
              con este mismo número:
            </p>
            <div className="space-y-1 pt-1">
              {duplicadosDetectados.map((dup) => (
                <div
                  key={dup.ID_Unico}
                  className="bg-white border border-red-200 rounded px-2.5 py-1.5 text-[11px] text-slate-800"
                >
                  <div className="font-semibold text-red-900">
                    {dup.Nro_Venta_Web} — NV: {dup.Nro_NP_ERP || 'S/N'} — {dup.Cliente}
                  </div>
                  <div className="text-slate-600">
                    Estado:{' '}
                    <strong>{ESTADOS_CONFIG[dup.Estado]?.label || dup.Estado}</strong> | Destino:{' '}
                    {dup.Destino} | Cargado: {formatearFechaVisual(dup.Fecha_Carga)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Canal Venta *</label>
            <select
              value={canalVenta}
              onChange={(e) => setCanalVenta(e.target.value)}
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
              placeholder={canalActualObj.placeholder}
              value={form.nroVentaWeb}
              onChange={(e) => setForm({ ...form, nroVentaWeb: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              N° Nota de Venta (NV)
            </label>
            <input
              type="text"
              placeholder="00111-00002172"
              value={form.nroNpErp}
              onChange={(e) => setForm({ ...form, nroNpErp: e.target.value })}
              className={`w-full border rounded px-3 py-2 text-sm ${
                duplicadosDetectados.length > 0
                  ? 'border-red-500 bg-red-50/40 font-semibold text-red-900'
                  : 'border-slate-300'
              }`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente *</label>
          <input
            required
            type="text"
            placeholder="Matias Nicolas Russo"
            value={form.cliente}
            onChange={(e) => setForm({ ...form, cliente: e.target.value })}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Detalle de Artículos / Latas *
            </label>
            <textarea
              required
              rows={2}
              placeholder="4x [20451] TSVE LAVABLE EXTERIOR 20 L..."
              value={form.detalleProducto}
              onChange={(e) => setForm({ ...form, detalleProducto: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Total Unid. *</label>
            <input
              required
              type="number"
              min="1"
              value={form.cantidadBultos}
              onChange={(e) => setForm({ ...form, cantidadBultos: Number(e.target.value) })}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Logística / Transporte
            </label>
            <select
              value={tipoTransporte}
              onChange={(e) => {
                const val = e.target.value;
                setTipoTransporte(val);
                if (val === 'EXTERNA' && !form.destino.startsWith('[EXT]')) {
                  setForm({ ...form, destino: DESTINO_DOMICILIO });
                }
              }}
              className="w-full border border-slate-300 rounded px-2.5 py-2 text-sm bg-white"
            >
              <option value="PROPIO">Reparto Propio Ámbito</option>
              <option value="EXTERNA">🚚 Logística Tercerizada / Expreso</option>
            </select>
          </div>
          {tipoTransporte === 'EXTERNA' && (
            <div>
              <label className="block text-xs font-semibold text-indigo-800 mb-1">
                Empresa / Transporte / Guía
              </label>
              <input
                type="text"
                placeholder="Ej: FLEXIT / Via Cargo / Andreani"
                value={detalleTransporte}
                onChange={(e) => setDetalleTransporte(e.target.value)}
                className="w-full border border-indigo-300 bg-white rounded px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Sale desde (Origen)
            </label>
            <select
              value={form.origen}
              onChange={(e) => setForm({ ...form, origen: e.target.value })}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white"
            >
              {['Depósito', 'Mar del Plata', 'AMBA', 'Interior'].map((grupo) => (
                <optgroup key={grupo} label={grupo}>
                  {SUCURSALES_DATA.filter((s) =>
                    grupo === 'Depósito'
                      ? s.zona === 'Depósito' || s.codigo === '630'
                      : s.localidad === grupo && s.zona !== 'Depósito' && s.codigo !== '630'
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
              value={form.destino}
              onChange={(e) => setForm({ ...form, destino: e.target.value })}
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
                      s.localidad === grupo && s.zona !== 'Depósito' && s.codigo !== '630'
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
            Observaciones / Domicilio de entrega
          </label>
          <input
            type="text"
            placeholder="Ej: retira por deposito, vta ivan"
            value={form.observaciones}
            onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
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
            className={`font-semibold px-4 py-2 rounded text-sm ${
              duplicadosDetectados.length > 0
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {guardando
              ? 'Guardando...'
              : duplicadosDetectados.length > 0
              ? 'Guardar de todas formas'
              : 'Guardar Pedido'}
          </button>
        </div>
      </form>
    </div>
  );
}
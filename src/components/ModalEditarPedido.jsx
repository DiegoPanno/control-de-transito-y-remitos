import React, { useState, useRef } from 'react';
import {
  CANALES_VENTA,
  SUCURSALES_DATA,
  DESTINO_DOMICILIO,
  formatSucursalLabel,
} from '../data/sucursales';
import { procesarArchivosPdf } from '../utils/pdfParsers';
import { normalizarClaveNV } from '../utils/formatters';

export default function ModalNuevoPedido({
  movimientos = [],
  sectorActivo = '',
  onClose,
  onGuardar,
  guardando,
}) {
  const fileInputRef = useRef(null);

  const [canalVenta, setCanalVenta] = useState('WEB');
  const [nroVentaWeb, setNroVentaWeb] = useState('');
  const [nroNpErp, setNroNpErp] = useState('');
  const [cliente, setCliente] = useState('');
  const [detalleProducto, setDetalleProducto] = useState('');
  const [cantidadBultos, setCantidadBultos] = useState(1);
  const [origen, setOrigen] = useState('[640] Depósito Mar del Plata (Mar del Plata)');
  const [destino, setDestino] = useState('[640] Depósito Mar del Plata (Mar del Plata)');
  const [esLogisticaExterna, setEsLogisticaExterna] = useState(false);
  const [detalleTransporte, setDetalleTransporte] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [archivosCargados, setArchivosCargados] = useState([]);
  const [leyendoPdf, setLeyendoPdf] = useState(false);
  const [mensajePdf, setMensajePdf] = useState('');

  const claveNvActual = normalizarClaveNV(nroNpErp);
  const nvYaExiste = Boolean(
    claveNvActual &&
      movimientos.some((m) => normalizarClaveNV(m?.Nro_NP_ERP) === claveNvActual)
  );

  const handleArchivosPdf = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setLeyendoPdf(true);
    setMensajePdf('');

    try {
      const res = await procesarArchivosPdf(files);
      setArchivosCargados((prev) => [...prev, ...(res.archivosLeidos || [])]);

      if (res.canalDetectado) setCanalVenta(res.canalDetectado);
      if (res.nroVenta) setNroVentaWeb(res.nroVenta);
      if (res.nroNV) setNroNpErp(res.nroNV);
      if (res.cliente) setCliente(res.cliente);
      if (res.detalleProducto) setDetalleProducto(res.detalleProducto);
      if (res.cantidadBultos) setCantidadBultos(res.cantidadBultos);

      if (res.origen) {
        setOrigen(res.origen);
      }

      if (res.retiraEnDeposito) {
        const depDestino =
          res.destino || res.origen || '[640] Depósito Mar del Plata (Mar del Plata)';
        setDestino(depDestino);
        setEsLogisticaExterna(false);
        setDetalleTransporte('');
      } else if (res.destino) {
        setDestino(res.destino);
      } else if (!res.esLogisticaExterna && res.origen) {
        // Si no es logística externa ni retiro en depósito, evita quedar pegado en Envío a Domicilio
        if (destino === DESTINO_DOMICILIO) {
          setDestino('[804] Alberti (Mar del Plata)');
        }
      }

      if (res.esLogisticaExterna && !res.retiraEnDeposito) {
        setEsLogisticaExterna(true);
        if (res.detalleTransporte) setDetalleTransporte(res.detalleTransporte);
        setDestino(DESTINO_DOMICILIO);
      }

      if (Array.isArray(res.observaciones) && res.observaciones.length > 0) {
        const textoObs = res.observaciones.join(' | ');
        setObservaciones((prev) => (prev ? `${prev} | ${textoObs}` : textoObs));
      }

      setMensajePdf(
        res.retiraEnDeposito
          ? 'Detectado "Retira por depósito": origen y destino configurados en depósito (podés cambiarlo manualmente).'
          : 'Datos extraídos del PDF. Revisá los campos antes de guardar.'
      );
    } catch (err) {
      console.error('Error leyendo PDF:', err);
      setMensajePdf('No se pudo leer el PDF. Podés cargar los datos manualmente.');
    } finally {
      setLeyendoPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const refCompleta = nroVentaWeb.trim()
      ? `${canalVenta}: ${nroVentaWeb.trim()}`
      : `${canalVenta}: S/N`;

    const tagLogistica =
      esLogisticaExterna && !destino.includes('[640]') && !destino.includes('[600]') && !destino.includes('[630]')
        ? `[Logística Externa${detalleTransporte.trim() ? `: ${detalleTransporte.trim()}` : ''}]`
        : '';

    const obsFinal = [observaciones.trim(), tagLogistica].filter(Boolean).join(' | ');

    onGuardar({
      nroVentaWeb: refCompleta,
      nroNpErp: nroNpErp.trim(),
      cliente: cliente.trim(),
      detalleProducto: detalleProducto.trim(),
      cantidadBultos: Number(cantidadBultos) || 1,
      origen,
      destino,
      observaciones: obsFinal,
      usuarioCarga: sectorActivo || 'E-commerce',
    });
  };

  const canalObj = CANALES_VENTA.find((c) => c.id === canalVenta) || CANALES_VENTA[0];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-xl my-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Nueva Venta / Pedido</h2>
            <p className="text-xs text-slate-500">
              Cargá un PDF (Nota de Venta Presea o etiqueta) o completá los datos manualmente.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm px-2 py-1"
          >
            ✕
          </button>
        </div>

        {/* Zona de carga PDF */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-amber-400 bg-amber-50/50 hover:bg-amber-50 rounded-lg p-3.5 text-center cursor-pointer transition"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            onChange={handleArchivosPdf}
            className="hidden"
          />
          <p className="text-xs font-semibold text-amber-900">
            {leyendoPdf
              ? '⏳ Leyendo PDF...'
              : archivosCargados.length > 0
              ? `✓ Cargados: ${archivosCargados.join(', ')} (clic para sumar otro PDF)`
              : '📄 Subir Nota de Venta PDF o Etiqueta (clic para seleccionar)'}
          </p>
          <p className="text-[11px] text-amber-800/80 mt-0.5">
            Detecta automáticamente NV, Cliente, Artículos, Retiro en Depósito, Sucursal o Logística Externa
          </p>
          {mensajePdf && (
            <p className="text-[11px] font-medium text-emerald-700 mt-1">{mensajePdf}</p>
          )}
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Canal Venta *
            </label>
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
              placeholder={canalObj.placeholder}
              value={nroVentaWeb}
              onChange={(e) => setNroVentaWeb(e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            />
          </div>

          <div className="col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              N° Nota de Venta (NV)
            </label>
            <input
              type="text"
              placeholder="00111-00002190"
              value={nroNpErp}
              onChange={(e) => setNroNpErp(e.target.value)}
              className={`w-full border rounded px-3 py-2 text-sm ${
                nvYaExiste
                  ? 'border-red-400 bg-red-50 text-red-900 font-semibold'
                  : 'border-slate-300'
              }`}
            />
            {nvYaExiste && (
              <p className="text-[11px] text-red-600 font-medium mt-0.5">
                ⚠ Esta NV ya figura cargada en el sistema.
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Cliente *</label>
          <input
            required
            type="text"
            placeholder="Nombre y apellido o razón social"
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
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
              placeholder="Ej: 1x [18052] CETOL BALANCE SATIN (Roble) 1 L"
              value={detalleProducto}
              onChange={(e) => setDetalleProducto(e.target.value)}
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
              value={cantidadBultos}
              onChange={(e) => setCantidadBultos(Number(e.target.value))}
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
              value={esLogisticaExterna ? 'EXTERNA' : 'PROPIO'}
              onChange={(e) => {
                const ext = e.target.value === 'EXTERNA';
                setEsLogisticaExterna(ext);
                if (ext) setDestino(DESTINO_DOMICILIO);
              }}
              className="w-full border border-slate-300 rounded px-2.5 py-2 text-sm bg-white"
            >
              <option value="PROPIO">Reparto Propio / Retiro</option>
              <option value="EXTERNA">🚚 Logística Externa / Expreso</option>
            </select>
          </div>

          {esLogisticaExterna && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Expreso / Transporte / Tracking
              </label>
              <input
                type="text"
                placeholder="Ej: FLEXIT / AMBAFLEX / CORREO ARGENTINO"
                value={detalleTransporte}
                onChange={(e) => setDetalleTransporte(e.target.value)}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm bg-white"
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
              value={origen}
              onChange={(e) => setOrigen(e.target.value)}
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
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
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
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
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
            disabled={guardando || leyendoPdf}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-2 rounded text-sm shadow-sm"
          >
            {guardando ? 'Guardando...' : 'Guardar Pedido'}
          </button>
        </div>
      </form>
    </div>
  );
}
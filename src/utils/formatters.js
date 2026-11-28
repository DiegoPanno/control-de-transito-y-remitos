import { SUCURSALES_DATA } from '../data/sucursales';

export function formatearFechaVisual(val) {
  if (!val) return '';
  const str = String(val);
  if (str.includes('T') && str.endsWith('Z')) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  return str;
}

export function esDemorado24hs(fechaStr, estado) {
  if (estado !== 'EN_TRANSITO' || !fechaStr) return false;
  const limpia = formatearFechaVisual(fechaStr);
  const partes = String(limpia).match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
  if (!partes) return false;
  const fecha = new Date(partes[3], partes[2] - 1, partes[1], partes[4], partes[5]);
  const diffHoras = (new Date() - fecha) / (1000 * 60 * 60);
  return diffHoras > 24;
}

export function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

// Normaliza NV para comparar (ej: "00111-00002199" y "111-2199" dan la misma clave)
export function normalizarClaveNV(nvStr) {
  const limpio = String(nvStr || '').trim().toUpperCase();
  if (!limpio || limpio === 'PENDIENTE' || limpio === '-') return '';
  return limpio.replace(/\b0+(\d+)/g, '$1').replace(/\s+/g, '');
}

// Devuelve un Set con todas las claves de NV que aparecen más de 1 vez
export function obtenerNvsDuplicadasSet(movimientos) {
  const conteo = {};
  for (const m of movimientos) {
    const clave = normalizarClaveNV(m.Nro_NP_ERP);
    if (!clave) continue;
    conteo[clave] = (conteo[clave] || 0) + 1;
  }
  const duplicadas = new Set();
  Object.entries(conteo).forEach(([clave, cant]) => {
    if (cant > 1) duplicadas.add(clave);
  });
  return duplicadas;
}

export function separarCanalYNumero(nroVentaWebStr) {
  const str = String(nroVentaWebStr || '').trim();
  const match = str.match(/^(WEB|BAPRO|TEL|WSP|MELI):\s*(.*)$/i);
  if (match) {
    return { canal: match[1].toUpperCase(), numero: match[2].trim() };
  }
  return { canal: 'WEB', numero: str };
}

export function extraerInfoLogisticaExterna(item) {
  const obs = String(item.Observaciones || '');
  const usr = String(item.Usuario_Despacho || '');
  const matchTag =
    obs.match(/\[Logística Externa(?::\s*([^\]]+))?\]/i) ||
    usr.match(/\[Logística Externa(?::\s*([^\]]+))?\]/i);
  if (matchTag) {
    return { esExterna: true, detalle: (matchTag[1] || '').trim() };
  }
  if (
    /log[ií]stica externa|flexit|expreso|andreani|via cargo|cruz del sur|oca|correo|comisionista/i.test(
      obs + ' ' + usr
    )
  ) {
    return { esExterna: true, detalle: '' };
  }
  return { esExterna: false, detalle: '' };
}

export function limpiarTagLogisticaObs(obsStr) {
  return String(obsStr || '')
    .replace(/\s*\|\s*\[Logística Externa[^\]]*\]/gi, '')
    .replace(/\[Logística Externa[^\]]*\]\s*/gi, '')
    .trim();
}

export function getSucursalInfo(labelStr) {
  if (!labelStr) return null;
  const match = String(labelStr).match(/^\[([^\]]+)\]/);
  if (!match) return null;
  return SUCURSALES_DATA.find((s) => s.codigo === match[1]) || null;
}

export function exportarMovimientosCSV(filtrados) {
  const cols = [
    'Fecha_Carga',
    'Nro_Venta_Web',
    'Nro_NP_ERP',
    'Cliente',
    'Detalle_Producto',
    'Cantidad_Bultos',
    'Origen',
    'Destino',
    'Tipo_Transporte',
    'Estado',
    'Nro_Remito',
    'Fecha_Despacho',
    'Usuario_Despacho',
    'Fecha_OK_Llegada',
    'Usuario_Recepcion',
    'Observaciones',
  ];
  const escapeCsv = (val) => `"${String(formatearFechaVisual(val) ?? '').replace(/"/g, '""')}"`;
  const csvLines = [
    cols.join(';'),
    ...filtrados.map((row) => {
      const logExt = extraerInfoLogisticaExterna(row);
      const tipoTransp = logExt.esExterna
        ? `Logística Externa${logExt.detalle ? ` (${logExt.detalle})` : ''}`
        : 'Reparto Propio';
      const rowExt = { ...row, Tipo_Transporte: tipoTransp };
      return cols.map((c) => escapeCsv(rowExt[c])).join(';');
    }),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `registro-remitos-ambito-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
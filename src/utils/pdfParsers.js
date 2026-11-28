import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { SUCURSALES_DATA, DESTINO_DOMICILIO, formatSucursalLabel } from '../data/sucursales';
import { normalizarTexto } from './formatters';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

async function extraerTextoOrdenadoPdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const items = content.items
      .filter((it) => it.str.trim() !== '')
      .map((it) => ({
        str: it.str.trim(),
        x: it.transform[4],
        y: Math.round(it.transform[5]),
      }));

    items.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 8) return b.y - a.y;
      return a.x - b.x;
    });

    let lastY = null;
    let pageLines = [];
    let currentLine = [];
    items.forEach((it) => {
      if (lastY !== null && Math.abs(it.y - lastY) > 8) {
        pageLines.push(currentLine.join(' '));
        currentLine = [];
      }
      currentLine.push(it.str);
      lastY = it.y;
    });
    if (currentLine.length) pageLines.push(currentLine.join(' '));
    fullText += pageLines.join('\n') + '\n';
  }
  return fullText;
}

function parsearPreseaDesdeTexto(fullText) {
  const nvMatch = fullText.match(/Nro\.\s*(\d{4,5}-\d{6,8})/i) || fullText.match(/(\d{5}-\d{8})/);
  const nroNV = nvMatch ? nvMatch[1] : '';

  const cliMatch = fullText.match(
    /Cliente:\s*(?:\n\s*)?(?:\d+\s+)?([A-ZÁÉÍÓÚÑa-záéíóúñ\s.,'-]+?)(?=\s*\n|\s*Domicilio)/i
  );
  const cliente = cliMatch ? cliMatch[1].trim() : '';

  const locMatch = fullText.match(/Localidad:\s*(?:\n\s*)?\(\d+\)\s*([A-ZÁÉÍÓÚÑ\s]+)/i);
  const localidadTexto = locMatch ? locMatch[1].trim().toUpperCase() : '';

  const lineas = fullText.split('\n');
  const articulos = [];
  let totalBultos = 0;

  for (const linea of lineas) {
    const artMatch = linea.match(/^(\d{4,8})\s+(.+?)\s+(\d+\.\d{2})\s+[\d.,]+/);
    if (artMatch) {
      const cod = artMatch[1];
      const desc = artMatch[2].trim();
      if (cod === '88888889' || /entrega e-commerce/i.test(desc)) continue;
      const cant = Math.round(parseFloat(artMatch[3])) || 1;
      articulos.push(`${cant}x [${cod}] ${desc}`);
      totalBultos += cant;
    }
  }

  const obsMatch = fullText.match(
    /Observaciones:\s*(.+?)(?=\s*Detalle de facturas|\s*DEUDA TOTAL|\s*SUBTOTAL|\s*NETO|\s*PLAZO|$)/is
  );
  const observaciones = obsMatch ? obsMatch[1].replace(/\s+/g, ' ').trim() : '';

  const obsNorm = normalizarTexto(observaciones);
  let canalDetectado = 'WEB';
  if (obsNorm.includes('BAPRO') || obsNorm.includes('PROVINCIA')) canalDetectado = 'BAPRO';
  else if (obsNorm.includes('TELEFON')) canalDetectado = 'TEL';
  else if (obsNorm.includes('WHATSAPP') || obsNorm.includes('WSP') || obsNorm.includes('CLIENGO'))
    canalDetectado = 'WSP';
  else if (obsNorm.includes('MERCADO LIBRE') || obsNorm.includes('MELI')) canalDetectado = 'MELI';

  const retiraPorDeposito = /RETIRA\s+(POR|EN)\s+DEPOSITO/i.test(obsNorm);

  let origen = null;
  let destino = null;

  if (retiraPorDeposito) {
    if (obsNorm.includes('GARIN') || localidadTexto.includes('GARIN')) {
      origen = '[600] Depósito Garín (AMBA)';
      destino = '[600] Depósito Garín (AMBA)';
    } else if (obsNorm.includes('TANDIL') || localidadTexto.includes('TANDIL')) {
      origen = '[630] Depo Interior (Tandil) (Interior)';
      destino = '[630] Depo Interior (Tandil) (Interior)';
    } else {
      origen = '[640] Depósito Mar del Plata (Mar del Plata)';
      destino = '[640] Depósito Mar del Plata (Mar del Plata)';
    }
  } else {
    let sucursalDetectada = null;
    for (const suc of SUCURSALES_DATA) {
      if (suc.zona === 'Depósito' || suc.codigo === '630') continue;
      const nombreBase = normalizarTexto(suc.nombre.split('(')[0].trim());
      if (nombreBase.length >= 4 && obsNorm.includes(nombreBase)) {
        sucursalDetectada = suc;
        break;
      }
    }

    if (sucursalDetectada) {
      destino = formatSucursalLabel(sucursalDetectada);
      if (sucursalDetectada.localidad === 'AMBA') origen = '[600] Depósito Garín (AMBA)';
      else if (sucursalDetectada.localidad === 'Interior')
        origen = '[630] Depo Interior (Tandil) (Interior)';
      else origen = '[640] Depósito Mar del Plata (Mar del Plata)';
    } else if (localidadTexto.includes('TANDIL')) {
      origen = '[630] Depo Interior (Tandil) (Interior)';
      destino = '[321] Falucho (Tandil) (Interior)';
    }
  }

  return {
    tipo: 'PRESEA_NV',
    nroNV,
    cliente,
    detalleProducto: articulos.join(' | '),
    cantidadBultos: totalBultos || 1,
    observaciones,
    canalDetectado,
    origen,
    destino,
    retiraEnDeposito: retiraPorDeposito,
  };
}

function parsearEtiquetaAmbaFlexDesdeTexto(fullText) {
  const orderExtMatch = fullText.match(/OrderExt:\s*(#[A-Z0-9_-]+)/i);
  const nroVenta = orderExtMatch ? orderExtMatch[1].trim() : '';

  const bultosCount = (fullText.match(/OrderExt:\s*#/gi) || []).length;

  const destMatch = fullText.match(/Destinatario:\s*([^\n]+)/i);
  const cliente = destMatch ? destMatch[1].trim() : '';

  const dirMatch = fullText.match(/Direcci[oó]n:\s*([^\n]+(?:\n[^\n]+)?)/i);
  const dirRaw = dirMatch ? dirMatch[1].replace(/\s+/g, ' ').trim() : '';
  const direccion = dirRaw.split('CP:')[0].trim();

  const cpMatch = fullText.match(/CP:\s*(\d{4})/i);
  const cp = cpMatch ? cpMatch[1] : '';

  const telMatch = fullText.match(/Tel\.?:\s*(\d{8,12})/i);
  const telefono = telMatch ? telMatch[1] : '';

  const puertaPisoMatch = fullText.match(/(Puerta:\s*[^\n]+)/i);
  const puertaPiso = puertaPisoMatch ? puertaPisoMatch[1].trim() : '';

  const refMatch = fullText.match(/---\s*([^\n]+(?:\n[^\n]+)?)/);
  const referencia = refMatch ? refMatch[1].replace(/\s+/g, ' ').trim() : '';

  const saleDeGarin = /Garin|Calle 26 774/i.test(fullText);

  const obsCompleta = [
    direccion ? `Domicilio: ${direccion}${cp ? ` (CP ${cp})` : ''}` : '',
    puertaPiso,
    telefono ? `Tel: ${telefono}` : '',
    referencia ? `Ref: ${referencia}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  return {
    tipo: 'ETIQUETA_AMBAFLEX',
    canalDetectado: 'WEB',
    nroVenta,
    cliente,
    cantidadBultos: bultosCount || 1,
    observaciones: obsCompleta,
    esLogisticaExterna: true,
    detalleTransporte: 'AMBAFLEX',
    origen: saleDeGarin ? '[600] Depósito Garín (AMBA)' : null,
    destino: DESTINO_DOMICILIO,
  };
}

function parsearEtiquetaFlexitDesdeTexto(fullText) {
  const ventaMatch = fullText.match(/Venta:\s*(#[A-Z0-9\s-]+?)(?=\n|Envio:|Rte\.|FLEXIT|flexit)/i);
  const nroVenta = ventaMatch ? ventaMatch[1].trim() : '';

  const locMatch = fullText.match(/^([A-ZÁÉÍÓÚÑ\s]{4,},\s*[A-ZÁÉÍÓÚÑ\s.]+)$/m);
  const localidad = locMatch ? locMatch[1].trim() : '';

  const dirMatch = fullText.match(/([^\n]+CP:\s*\d{4})/i);
  const direccion = dirMatch ? dirMatch[1].trim() : '';

  const telMatch = fullText.match(/\b(11\d{8}|\d{10,11})\b/);
  const telefono = telMatch ? telMatch[1] : '';

  const etiquetasCount = (fullText.match(/Venta:\s*#/gi) || []).length;

  let cliente = '';
  const lines = fullText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    if (telefono && lines[i].includes(telefono) && i > 0) {
      const candidato = lines[i - 1];
      if (
        !candidato.includes('CIUDADELA') &&
        !candidato.includes('FLEXIT') &&
        !candidato.includes('CP:')
      ) {
        cliente = candidato;
        break;
      }
    }
  }

  const obsMatch = fullText.match(/Observaci[oó]n:\s*(.+?)(?=\n|FLEXIT|flexit|Venta:|Envio:|$)/i);
  const obsEtiqueta = obsMatch ? obsMatch[1].trim() : '';

  const destinoDomicilioTexto = [direccion, localidad].filter(Boolean).join(' - ');
  const obsCompleta = [
    destinoDomicilioTexto ? `Domicilio: ${destinoDomicilioTexto}` : '',
    telefono ? `Tel: ${telefono}` : '',
    obsEtiqueta,
  ]
    .filter(Boolean)
    .join(' | ');

  const esAmba = /CP:\s*1\d{3}/.test(direccion);

  return {
    tipo: 'ETIQUETA_FLEXIT',
    canalDetectado: 'WEB',
    nroVenta,
    cliente,
    cantidadBultos: etiquetasCount || 1,
    observaciones: obsCompleta,
    esLogisticaExterna: true,
    detalleTransporte: 'FLEXIT',
    origen: esAmba ? '[600] Depósito Garín (AMBA)' : null,
    destino: DESTINO_DOMICILIO,
  };
}

function parsearEtiquetaCorreoArgentinoDesdeTexto(fullText) {
  const idExtMatch = fullText.match(/ID EXTERNO\s*(?:\n\s*)?([A-Z0-9-]+)/i);
  const idExterno = idExtMatch ? idExtMatch[1].trim() : '';

  const ttMatch = fullText.match(/T&T\s+([A-Z]{2}\d{9}AR)/i) || fullText.match(/\b([A-Z]{2}\d{9}AR)\b/);
  const tracking = ttMatch ? ttMatch[1].trim() : '';

  const destMatch = fullText.match(/DESTINATARIO\s*(?:\n\s*)?([^\n]+)/i);
  const cliente = destMatch ? destMatch[1].trim() : '';

  const esBapro = /^BPR-/i.test(idExterno);
  const saleDeMdp = /Mar Del Plata|CP:\s*7600/i.test(fullText);

  return {
    tipo: 'ETIQUETA_CORREO',
    canalDetectado: esBapro ? 'BAPRO' : 'WEB',
    nroVenta: idExterno || tracking,
    cliente,
    cantidadBultos: 1,
    observaciones: tracking ? `Tracking Correo Argentino: ${tracking}` : '',
    esLogisticaExterna: true,
    detalleTransporte: tracking ? `CORREO ARGENTINO (${tracking})` : 'CORREO ARGENTINO',
    origen: saleDeMdp ? '[640] Depósito Mar del Plata (Mar del Plata)' : null,
    destino: DESTINO_DOMICILIO,
  };
}

export async function procesarArchivosPdf(fileList) {
  const resultado = {
    archivosLeidos: [],
    canalDetectado: null,
    nroVenta: '',
    nroNV: '',
    cliente: '',
    detalleProducto: '',
    cantidadBultos: 0,
    observaciones: [],
    esLogisticaExterna: false,
    detalleTransporte: '',
    origen: null,
    destino: null,
    retiraEnDeposito: false,
  };

  for (const file of fileList) {
    const fullText = await extraerTextoOrdenadoPdf(file);
    resultado.archivosLeidos.push(file.name);

    if (/NOTAVTAL|NOTA DE VENTA|GRUPO INGACOT/i.test(fullText)) {
      const nv = parsearPreseaDesdeTexto(fullText);
      if (nv.nroNV) resultado.nroNV = nv.nroNV;
      if (nv.cliente) resultado.cliente = nv.cliente;
      if (nv.detalleProducto) resultado.detalleProducto = nv.detalleProducto;
      if (nv.cantidadBultos) resultado.cantidadBultos = nv.cantidadBultos;
      if (nv.observaciones) resultado.observaciones.push(nv.observaciones);
      if (!resultado.canalDetectado) resultado.canalDetectado = nv.canalDetectado;
      if (!resultado.origen && nv.origen) resultado.origen = nv.origen;
      if (!resultado.destino && nv.destino) resultado.destino = nv.destino;
      if (nv.retiraEnDeposito) resultado.retiraEnDeposito = true;
    } else if (/OrderExt:|Flex\s*-\s*Residencial|Garin/i.test(fullText)) {
      const af = parsearEtiquetaAmbaFlexDesdeTexto(fullText);
      resultado.canalDetectado = 'WEB';
      if (af.nroVenta) resultado.nroVenta = af.nroVenta;
      if (af.cliente && !resultado.cliente) resultado.cliente = af.cliente;
      if (!resultado.cantidadBultos) resultado.cantidadBultos = af.cantidadBultos;
      if (af.observaciones) resultado.observaciones.push(af.observaciones);
      resultado.esLogisticaExterna = true;
      resultado.detalleTransporte = af.detalleTransporte;
      if (af.origen) resultado.origen = af.origen;
      resultado.destino = af.destino;
    } else if (/Correo\s*Argentino|PAQ\.AR/i.test(fullText)) {
      const ca = parsearEtiquetaCorreoArgentinoDesdeTexto(fullText);
      resultado.canalDetectado = ca.canalDetectado;
      if (ca.nroVenta) resultado.nroVenta = ca.nroVenta;
      if (ca.cliente && !resultado.cliente) resultado.cliente = ca.cliente;
      if (!resultado.cantidadBultos) resultado.cantidadBultos = ca.cantidadBultos;
      if (ca.observaciones) resultado.observaciones.push(ca.observaciones);
      resultado.esLogisticaExterna = true;
      resultado.detalleTransporte = ca.detalleTransporte;
      if (ca.origen) resultado.origen = ca.origen;
      resultado.destino = ca.destino;
    } else if (/FLEXIT|Envio:\s*#/i.test(fullText)) {
      const flx = parsearEtiquetaFlexitDesdeTexto(fullText);
      resultado.canalDetectado = 'WEB';
      if (flx.nroVenta) resultado.nroVenta = flx.nroVenta;
      if (flx.cliente && !resultado.cliente) resultado.cliente = flx.cliente;
      if (!resultado.cantidadBultos && flx.cantidadBultos) {
        resultado.cantidadBultos = flx.cantidadBultos;
      }
      if (flx.observaciones) resultado.observaciones.push(flx.observaciones);
      resultado.esLogisticaExterna = true;
      resultado.detalleTransporte = flx.detalleTransporte;
      if (flx.origen) resultado.origen = flx.origen;
      resultado.destino = flx.destino;
    }
  }

  return resultado;
}
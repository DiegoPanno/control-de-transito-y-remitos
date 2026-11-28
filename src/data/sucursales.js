export const DEFAULT_API_URL =
  'https://script.google.com/macros/s/AKfycbxVc_Kd4KsTahm_Vp8Zus7ZG_Tho4fjPykV4tDKm_2CkOwGShB7pygsYRXqQvlOnmicbQ/exec';

export const DESTINO_DOMICILIO = '[EXT] Envío a Domicilio (Logística Externa)';

export const CANALES_VENTA = [
  { id: 'WEB', label: 'Venta Web', placeholder: 'Ej: #317 OBPXSJAYW' },
  { id: 'BAPRO', label: 'Tienda Provincia (Bapro)', placeholder: 'Ej: N° Orden Bapro' },
  { id: 'TEL', label: 'Venta Telefónica', placeholder: 'Ej: N° Pedido / Teléfono cliente' },
  { id: 'WSP', label: 'WhatsApp / Cliengo', placeholder: 'Ej: Teléfono / Nombre contacto' },
  { id: 'MELI', label: 'Mercado Libre', placeholder: 'Ej: #2000009876543210' },
];

export const SUCURSALES_DATA = [
  // Depósitos Centrales / Logística
  { codigo: '640', localidad: 'Mar del Plata', zona: 'Depósito', nombre: 'Depósito Mar del Plata', mail: '', tel: '' },
  { codigo: '600', localidad: 'AMBA', zona: 'Depósito', nombre: 'Depósito Garín', mail: '', tel: '' },
  { codigo: '630', localidad: 'Interior', zona: 'Tandil', nombre: 'Depo Interior (Tandil)', mail: 'logistica.interior@ingacot.com.ar', tel: '249 436-3006' },

  // Mar del Plata - Pinturerías Ámbito
  { codigo: '809', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Mario Bravo', mail: 'mariobravo@pintureriasambito.com', tel: '223 683-3613' },
  { codigo: '802', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Edison', mail: 'edison@pintureriasambito.com', tel: '223 582-3878' },
  { codigo: '823', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Puerto', mail: 'puerto@pintureriasambito.com', tel: '223 582-3880' },
  { codigo: '825', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Talcahuano', mail: 'talcahuano@pintureriasambito.com', tel: '223 546-4887' },
  { codigo: '803', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Santa Fe', mail: 'sucursal.santafe@pintureriasambito.com', tel: '223 582-3886' },
  { codigo: '811', localidad: 'Mar del Plata', zona: 'Sur', nombre: 'Alem', mail: 'alem@pintureriasambito.com', tel: '223 546-5128' },
  { codigo: '801', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Independencia', mail: 'independencia@pintureriasambito.com', tel: '223 692-8849' },
  { codigo: '804', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Alberti', mail: 'alberti@pintureriasambito.com', tel: '223 582-3881' },
  { codigo: '821', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Colón', mail: 'colon@pintureriasambito.com', tel: '223 582-3884' },
  { codigo: '806', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Libertad', mail: 'libertadyjara@pintureriasambito.com', tel: '223 582-3896' },
  { codigo: '827', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Juncal', mail: 'sucursal.juncal@pintureriasambito.com', tel: '223 582-3901' },
  { codigo: '808', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Tejedor', mail: 'sucursal.tejedor@pintureriasambito.com', tel: '223 582-3882' },
  { codigo: '814', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Profesional (Malvinas)', mail: 'sucursal.malvinas@ingacot.com.ar', tel: '223 680-2516' },
  { codigo: '829', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Miramar', mail: 'miramar@pintureriasambito.com', tel: '229 152-7213' },

  // Mar del Plata - Pinturerías del Centro
  { codigo: 'PDC-1', localidad: 'Mar del Plata', zona: 'Norte', nombre: 'Constitución (Centro)', mail: 'sucursal.constitucion@ingacot.com.ar', tel: '223 680-2511' },
  { codigo: 'PDC-2', localidad: 'Mar del Plata', zona: 'Centro', nombre: '180 (Centro)', mail: 'sucursal.180@ingacot.com.ar', tel: '223 680-2514' },
  { codigo: 'PDC-3', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Dorrego (Centro)', mail: 'sucursal.dorrego@ingacot.com.ar', tel: '223 447-1097' },
  { codigo: 'PDC-4', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'San Juan (Centro)', mail: 'sucursal.sanjuan@ingacot.com.ar', tel: '223 680-2502' },
  { codigo: 'PDC-5', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Luro (Centro)', mail: 'sucursal.luro@ingacot.com.ar', tel: '223 449-7934' },
  { codigo: 'PDC-6', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Catamarca (Centro)', mail: 'sucursal.catamarca@ingacot.com.ar', tel: '223 680-2509' },
  { codigo: 'PDC-7', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Juan B Justo (Centro)', mail: 'sucursal.jbjusto@ingacot.com.ar', tel: '223 680-2503' },
  { codigo: 'PDC-8', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Peña (Centro)', mail: 'sucursal.pena@ingacot.com.ar', tel: '223 530-2728' },
  { codigo: 'PDC-9', localidad: 'Mar del Plata', zona: 'Centro', nombre: 'Bouchard (Centro)', mail: 'sucursal.bouchard@ingacot.com.ar', tel: '223 575-5456' },

  // AMBA
  { codigo: '254', localidad: 'AMBA', zona: 'CABA', nombre: 'Flores', mail: 'sucursal.flores@ingacot.com.ar', tel: '11 2792-0869' },
  { codigo: '260', localidad: 'AMBA', zona: 'CABA', nombre: 'Villa del Parque', mail: 'sucursal.vdelparque@ingacot.com.ar', tel: '11 3130-0830' },
  { codigo: '255', localidad: 'AMBA', zona: 'Norte', nombre: 'Florida', mail: 'sucursal.florida@ingacot.com.ar', tel: '11 3487-6001' },
  { codigo: '253', localidad: 'AMBA', zona: 'Norte', nombre: 'San Martín', mail: 'sucursal.sanmartin@ingacot.com.ar', tel: '11 3226-6543' },
  { codigo: '256', localidad: 'AMBA', zona: 'Norte', nombre: 'San Isidro', mail: 'sucursal.sanisidro@ingacot.com.ar', tel: '11 3425-7672' },
  { codigo: '257', localidad: 'AMBA', zona: 'Norte', nombre: 'Olivos', mail: 'sucursal.olivos@ingacot.com.ar', tel: '11 2468-2683' },
  { codigo: '258', localidad: 'AMBA', zona: 'Norte', nombre: 'Acassuso', mail: 'sucursal.acassuso@ingacot.com.ar', tel: '11 2718-0642' },
  { codigo: '280', localidad: 'AMBA', zona: 'Norte', nombre: 'Escobar', mail: 'sucursal.escobar@ingacot.com.ar', tel: '11 7191-5643' },
  { codigo: '282', localidad: 'AMBA', zona: 'Norte', nombre: 'Pilar', mail: 'sucursal.pilar@ingacot.com.ar', tel: '11 5346-0050' },
  { codigo: '283', localidad: 'AMBA', zona: 'Norte', nombre: 'Pacheco', mail: 'sucursal.pacheco@ingacot.com.ar', tel: '11 5377-1109' },
  { codigo: '284', localidad: 'AMBA', zona: 'Norte', nombre: 'Villa Ballester', mail: 'sucursal.villaballester@ingacot.com.ar', tel: '11 7180-4003' },

  // Interior
  { codigo: '321', localidad: 'Interior', zona: 'Tandil', nombre: 'Falucho (Tandil)', mail: 'sucursal.falucho@ingacot.com.ar', tel: '249 457-3129' },
  { codigo: '322', localidad: 'Interior', zona: 'Tandil', nombre: 'Yrigoyen (Tandil)', mail: 'sucursal.yrigoyen@ingacot.com.ar', tel: '249 464-2201' },
  { codigo: '323', localidad: 'Interior', zona: 'Tandil', nombre: 'Quintana (Tandil)', mail: 'sucursal.quintana@ingacot.com.ar', tel: '249 438-1133' },
  { codigo: '329', localidad: 'Interior', zona: 'Benito Juárez', nombre: 'Benito Juárez', mail: 'sucursal.benitojuarez@ingacot.com.ar', tel: '229 240-0068' },
  { codigo: '331', localidad: 'Interior', zona: 'Bolívar', nombre: 'Bolívar', mail: 'sucursal.bolivar@ingacot.com.ar', tel: '231 462-7003' },
  { codigo: '341', localidad: 'Interior', zona: 'Trenque Lauquen', nombre: 'Trenque Lauquen', mail: 'sucursal.trenquelauquen@ingacot.com.ar', tel: '2392 628105' },
  { codigo: '361', localidad: 'Interior', zona: 'Pehuajó', nombre: 'Pehuajó', mail: 'sucursal.pehuajo@ingacot.com.ar', tel: '2396 44-4260' },
  { codigo: '362', localidad: 'Interior', zona: 'Pehuajó', nombre: 'Pehuajó II', mail: 'sucursal.pehuajo2@ingacot.com.ar', tel: '2396 44-4261' },
  { codigo: '325', localidad: 'Interior', zona: 'Azul', nombre: 'Azul', mail: 'sucursal.azul@ingacot.com.ar', tel: '228 150-7416' },
  { codigo: '351', localidad: 'Interior', zona: 'Olavarría', nombre: 'Olavarría 1', mail: 'sucursal.olavarria@ingacot.com.ar', tel: '228 459-9613' },
  { codigo: '353', localidad: 'Interior', zona: 'Olavarría', nombre: 'Olavarría 2', mail: 'sucursal.olavarria2@ingacot.com.ar', tel: '228 464-4111' },
  { codigo: '370', localidad: 'Interior', zona: 'Tres Arroyos', nombre: 'Tres Arroyos', mail: 'sucursal.tresarroyos@ingacot.com.ar', tel: '2983 69-8516' },
];

export const formatSucursalLabel = (s) => `[${s.codigo}] ${s.nombre} (${s.localidad})`;

export const ESTADOS_CONFIG = {
  PENDIENTE: {
    label: 'Pendiente de Remitir',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  EN_TRANSITO: {
    label: 'En Tránsito (Sin OK)',
    badge: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  RECIBIDO_OK: {
    label: 'Recibido OK / Entregado Correo',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  ENTREGADO: {
    label: 'Entregado al Cliente',
    badge: 'bg-slate-200 text-slate-700 border-slate-300',
  },
  RETIRADO_ORIGEN: {
    label: 'Retirado en Origen (Bloqueado)',
    badge: 'bg-purple-100 text-purple-800 border-purple-300',
  },
};
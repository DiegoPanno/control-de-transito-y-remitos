
import React, { useState, useEffect, useMemo } from 'react';
import { DEFAULT_API_URL } from './data/sucursales';
import {
  esDemorado24hs,
  extraerInfoLogisticaExterna,
  exportarMovimientosCSV,
  obtenerNvsDuplicadasSet,
  normalizarClaveNV,
} from './utils/formatters';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import FilterBar from './components/FilterBar';
import MovimientoCard from './components/MovimientoCard';
import RegistroTable from './components/RegistroTable';
import ModalNuevoPedido from './components/ModalNuevoPedido';
import ModalEditarPedido from './components/ModalEditarPedido';
import ModalAccionEstado from './components/ModalAccionEstado';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMsg: error?.message || 'Error inesperado en la interfaz',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-200 flex items-center justify-center p-6">
          <div className="bg-white border border-red-300 rounded-xl max-w-lg w-full p-6 space-y-4 shadow">
            <h2 className="text-base font-bold text-red-700">
              Se produjo un error de renderizado
            </h2>
            <p className="text-xs font-mono bg-red-50 text-red-900 p-3 rounded border border-red-200">
              {this.state.errorMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMsg: '' });
                if (this.props.onReset) this.props.onReset();
              }}
              className="bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded"
            >
              Recuperar vista
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [apiUrl, setApiUrl] = useState(
    () => localStorage.getItem('ambito_gas_url') || DEFAULT_API_URL
  );
  const [sectorActivo, setSectorActivo] = useState(
    () => localStorage.getItem('ambito_sector_activo') || 'E-commerce'
  );
  const [mostrarConfig, setMostrarConfig] = useState(false);
  const [vista, setVista] = useState('TARJETAS');
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Filtros
  const [filtroLocalidad, setFiltroLocalidad] = useState('TODAS');
  const [filtroSucursal, setFiltroSucursal] = useState('TODAS');
  const [filtroEstado, setFiltroEstado] = useState('ACTIVOS');
  const [filtroTransporte, setFiltroTransporte] = useState('TODOS');
  const [busqueda, setBusqueda] = useState('');

  // Modales
  const [modalNuevo, setModalNuevo] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [accionModal, setAccionModal] = useState(null);

  useEffect(() => {
    document.title = 'Control de Tránsito y Remitos | Pinturerías Ámbito';
  }, []);

  useEffect(() => {
    localStorage.setItem('ambito_sector_activo', sectorActivo);
  }, [sectorActivo]);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const res = await fetch(apiUrl);
      const json = await res.json();
      if (json.status === 'ok') {
        const filasValidas = (json.data || []).filter(
          (row) =>
            row &&
            typeof row === 'object' &&
            (row.ID_Unico || row.Nro_Venta_Web || row.Cliente)
        );
        setMovimientos(filasValidas.reverse());
      }
    } catch (err) {
      console.error('Error cargando datos:', err);
      alert('No se pudo conectar con Google Sheets. Verificá la conexión.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [apiUrl]);

  const guardarUrlApi = (e) => {
    e.preventDefault();
    localStorage.setItem('ambito_gas_url', apiUrl.trim());
    setMostrarConfig(false);
    cargarDatos();
  };

  const handleCrearPedido = async (datosNuevo) => {
    setGuardando(true);
    try {
      await fetch(apiUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'CREATE', ...datosNuevo }),
      });
      setModalNuevo(false);
      await cargarDatos();
    } catch (err) {
      alert('Error al guardar el pedido en Sheets');
    } finally {
      setGuardando(false);
    }
  };

  const handleGuardarEdicion = async (datosEditados) => {
    setGuardando(true);
    try {
      await fetch(apiUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'EDIT_FULL', ...datosEditados }),
      });
      setEditModal(null);
      await cargarDatos();
    } catch (err) {
      alert('Error al guardar los cambios en Sheets');
    } finally {
      setGuardando(false);
    }
  };

  const handleActualizarEstado = async (datosEstado) => {
    setGuardando(true);
    try {
      await fetch(apiUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'UPDATE_STATUS', ...datosEstado }),
      });
      setAccionModal(null);
      await cargarDatos();
    } catch (err) {
      alert('Error al actualizar estado en Sheets');
    } finally {
      setGuardando(false);
    }
  };

  const nvsDuplicadas = useMemo(
    () => obtenerNvsDuplicadasSet(movimientos),
    [movimientos]
  );

  const filtrados = useMemo(() => {
    return movimientos.filter((m) => {
      if (!m || typeof m !== 'object') return false;
      if (filtroLocalidad !== 'TODAS') {
        const dest = String(m.Destino || '');
        const orig = String(m.Origen || '');
        if (
          !dest.includes(`(${filtroLocalidad})`) &&
          !orig.includes(`(${filtroLocalidad})`)
        ) {
          return false;
        }
      }
      if (filtroSucursal !== 'TODAS') {
        if (m.Destino !== filtroSucursal && m.Origen !== filtroSucursal)
          return false;
      }
      if (filtroEstado === 'ACTIVOS') {
        if (m.Estado === 'ENTREGADO' || m.Estado === 'RETIRADO_ORIGEN')
          return false;
      } else if (filtroEstado !== 'TODOS') {
        if (m.Estado !== filtroEstado) return false;
      }
      if (filtroTransporte !== 'TODOS') {
        const logExt = extraerInfoLogisticaExterna(m);
        if (filtroTransporte === 'EXTERNA' && !logExt.esExterna) return false;
        if (filtroTransporte === 'PROPIO' && logExt.esExterna) return false;
      }
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase();
        const texto = `${m.Nro_Venta_Web || ''} ${m.Cliente || ''} ${
          m.Nro_NP_ERP || ''
        } ${m.Nro_Remito || ''} ${m.Detalle_Producto || ''} ${
          m.Destino || ''
        } ${m.Observaciones || ''}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [
    movimientos,
    filtroLocalidad,
    filtroSucursal,
    filtroEstado,
    filtroTransporte,
    busqueda,
  ]);

  const kpis = useMemo(() => {
    return {
      pendientes: movimientos.filter((m) => m.Estado === 'PENDIENTE').length,
      enTransito: movimientos.filter((m) => m.Estado === 'EN_TRANSITO').length,
      demorados: movimientos.filter((m) =>
        esDemorado24hs(m.Fecha_Despacho, m.Estado)
      ).length,
      listosRetiro: movimientos.filter((m) => m.Estado === 'RECIBIDO_OK').length,
    };
  }, [movimientos]);

  const abrirEdicionSegura = (it) => {
    if (it && typeof it === 'object') {
      setEditModal({ ...it });
    }
  };

  return (
    <ErrorBoundary
      onReset={() => {
        setEditModal(null);
        setAccionModal(null);
        setModalNuevo(false);
      }}
    >
      <div className="min-h-screen flex flex-col bg-slate-200/85 text-slate-800">
        <Header
          vista={vista}
          setVista={setVista}
          setFiltroEstado={setFiltroEstado}
          totalMovimientos={movimientos.length}
          sectorActivo={sectorActivo}
          setSectorActivo={setSectorActivo}
          mostrarConfig={mostrarConfig}
          setMostrarConfig={setMostrarConfig}
          apiUrl={apiUrl}
          setApiUrl={setApiUrl}
          guardarUrlApi={guardarUrlApi}
          cargarDatos={cargarDatos}
          cargando={cargando}
          abrirNuevoModal={() => setModalNuevo(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
          <KpiCards kpis={kpis} />

          <FilterBar
            busqueda={busqueda}
            setBusqueda={setBusqueda}
            filtroLocalidad={filtroLocalidad}
            setFiltroLocalidad={setFiltroLocalidad}
            filtroSucursal={filtroSucursal}
            setFiltroSucursal={setFiltroSucursal}
            filtroTransporte={filtroTransporte}
            setFiltroTransporte={setFiltroTransporte}
            filtroEstado={filtroEstado}
            setFiltroEstado={setFiltroEstado}
            vista={vista}
            onExportarCSV={() => exportarMovimientosCSV(filtrados)}
          />

          {nvsDuplicadas.size > 0 && (
            <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-2.5 rounded-lg text-xs flex items-center justify-between">
              <span>
                <strong>⚠ Atención:</strong> Se detectaron{' '}
                <strong>{nvsDuplicadas.size} Nota(s) de Venta repetida(s)</strong>{' '}
                en el sistema (marcadas en rojo). Revisalas para evitar doble
                despacho.
              </span>
            </div>
          )}

          {vista === 'TARJETAS' ? (
            <div className="space-y-3">
              {filtrados.length === 0 ? (
                <div className="bg-white p-10 rounded-lg border border-slate-300/80 text-center text-slate-500 text-sm shadow-sm">
                  {cargando
                    ? 'Cargando movimientos desde Google Sheets...'
                    : 'No hay movimientos registrados con estos filtros. Tocá "+ Nueva Venta / Pedido" para cargar uno.'}
                </div>
              ) : (
                filtrados.map((item, idx) => (
                  <MovimientoCard
                    key={item.ID_Unico || `${item.Nro_Venta_Web || 'item'}-${idx}`}
                    item={item}
                    esDuplicada={nvsDuplicadas.has(
                      normalizarClaveNV(item.Nro_NP_ERP)
                    )}
                    onEditar={abrirEdicionSegura}
                    onAccion={(it, nuevoEstado) =>
                      it ? setAccionModal({ item: it, nuevoEstado }) : null
                    }
                  />
                ))
              )}
            </div>
          ) : (
            <RegistroTable
              filtrados={filtrados}
              nvsDuplicadas={nvsDuplicadas}
              onEditar={abrirEdicionSegura}
            />
          )}
        </main>

        <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              Pinturerías Ámbito · Sistema de Control de Tránsito y Remitos
            </span>
            <span className="text-slate-300 font-medium">
              Copyright © {new Date().getFullYear()}{' '}
              <strong className="text-amber-400">Diego Panno</strong> 
            </span>
          </div>
        </footer>

        {modalNuevo && (
          <ModalNuevoPedido
            movimientos={movimientos}
            onClose={() => setModalNuevo(false)}
            onGuardar={handleCrearPedido}
            guardando={guardando}
          />
        )}

        {editModal &&
          typeof editModal === 'object' &&
          Boolean(editModal.ID_Unico || editModal.Nro_Venta_Web || editModal.Cliente) && (
            <ModalEditarPedido
              key={editModal.ID_Unico || editModal.Nro_NP_ERP || 'edit-modal'}
              item={editModal}
              sectorActivo={sectorActivo}
              onClose={() => setEditModal(null)}
              onGuardar={handleGuardarEdicion}
              guardando={guardando}
            />
          )}

        {accionModal && typeof accionModal === 'object' && accionModal.item && (
          <ModalAccionEstado
            key={`${accionModal.item.ID_Unico || 'acc'}-${accionModal.nuevoEstado}`}
            accionModal={accionModal}
            sectorActivo={sectorActivo}
            onClose={() => setAccionModal(null)}
            onConfirmar={handleActualizarEstado}
            guardando={guardando}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
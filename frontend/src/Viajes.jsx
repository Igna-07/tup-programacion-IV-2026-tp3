import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";
import { formatearFecha } from "./utils";

// Historial de viajes, filtrado por vehiculo o por conductor, con total de km
export function Viajes() {
  const [viajes, setViajes] = useState([]);
  const [totalKilometros, setTotalKilometros] = useState(0);
  const [vehiculos, setVehiculos] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { fetchAuth } = useAuth();

  const vehiculoId = searchParams.get("vehiculoId") || "";
  const conductorId = searchParams.get("conductorId") || "";

  // Cargo los vehiculos y conductores para los filtros
  useEffect(() => {
    fetchAuth(`${API_URL}/vehiculos`).then(async (r) => {
      if (r.ok) setVehiculos(await r.json());
    });
    fetchAuth(`${API_URL}/conductores`).then(async (r) => {
      if (r.ok) setConductores(await r.json());
    });
  }, [fetchAuth]);

  const obtenerViajes = useCallback(async () => {
    let url = `${API_URL}/viajes`;
    if (vehiculoId) url = `${API_URL}/vehiculos/${vehiculoId}/viajes`;
    else if (conductorId) url = `${API_URL}/conductores/${conductorId}/viajes`;

    const response = await fetchAuth(url);

    if (!response.ok) {
      setError(mensajeError(await response.json()));
      setViajes([]);
      setTotalKilometros(0);
      return;
    }

    const datos = await response.json();
    setError(null);
    setViajes(datos.viajes);
    setTotalKilometros(datos.totalKilometros);
  }, [vehiculoId, conductorId, fetchAuth]);

  useEffect(() => {
    obtenerViajes();
  }, [obtenerViajes]);

  const eliminar = async (viaje) => {
    if (!confirm(`¿Eliminar el viaje ${viaje.origen} - ${viaje.destino}?`)) return;

    const response = await fetchAuth(`${API_URL}/viajes/${viaje.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setError(mensajeError(await response.json()));
      return;
    }

    obtenerViajes();
  };

  // Solo se filtra por uno a la vez
  const filtrarVehiculo = (id) =>
    setSearchParams(id ? { vehiculoId: id } : {});
  const filtrarConductor = (id) =>
    setSearchParams(id ? { conductorId: id } : {});

  return (
    <>
      <h1>Viajes</h1>

      <Link to="/viajes/nuevo">
        <button>Registrar viaje</button>
      </Link>

      <h3>Consultar historial</h3>
      <div className="filtros">
        <div>
          <label htmlFor="filtroVehiculo">Por vehículo:</label>
          <select
            id="filtroVehiculo"
            value={vehiculoId}
            onChange={(e) => filtrarVehiculo(e.target.value)}
          >
            <option value="">Todos</option>
            {vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.marca} {v.modelo} ({v.patente})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtroConductor">Por conductor:</label>
          <select
            id="filtroConductor"
            value={conductorId}
            onChange={(e) => filtrarConductor(e.target.value)}
          >
            <option value="">Todos</option>
            {conductores.map((c) => (
              <option key={c.id} value={c.id}>
                {c.apellido}, {c.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="total">
        Total recorrido: <b>{totalKilometros.toLocaleString("es-AR")} km</b> en{" "}
        {viajes.length} viaje(s)
      </p>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Salida</th>
            <th>Llegada</th>
            <th>Origen</th>
            <th>Destino</th>
            <th>Km</th>
            <th>Vehículo</th>
            <th>Conductor</th>
            <th>Observaciones</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {viajes.map((v) => (
            <tr key={v.id}>
              <td>{formatearFecha(v.fechaSalida)}</td>
              <td>{formatearFecha(v.fechaLlegada)}</td>
              <td>{v.origen}</td>
              <td>{v.destino}</td>
              <td>{Number(v.kilometros)}</td>
              <td>{v.vehiculo}</td>
              <td>{v.conductor}</td>
              <td>{v.observaciones}</td>
              <td className="acciones">
                <Link to={`/viajes/${v.id}`}>
                  <button className="chico secundario">Editar</button>
                </Link>
                <button className="chico peligro" onClick={() => eliminar(v)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {viajes.length === 0 && (
            <tr>
              <td colSpan={9}>No hay viajes</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";

export function Vehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [error, setError] = useState(null);
  const { fetchAuth } = useAuth();

  const obtenerVehiculos = useCallback(async () => {
    const response = await fetchAuth(`${API_URL}/vehiculos`);

    if (!response.ok) {
      setError("No se pudieron cargar los vehículos");
      setVehiculos([]);
      return;
    }

    setVehiculos(await response.json());
  }, [fetchAuth]);

  useEffect(() => {
    obtenerVehiculos();
  }, [obtenerVehiculos]);

  const eliminar = async (vehiculo) => {
    if (!confirm(`¿Eliminar el vehículo ${vehiculo.patente}?`)) return;

    setError(null);
    const response = await fetchAuth(`${API_URL}/vehiculos/${vehiculo.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setError(mensajeError(await response.json()));
      return;
    }

    obtenerVehiculos();
  };

  return (
    <>
      <h1>Vehículos</h1>

      <Link to="/vehiculos/nuevo">
        <button>Nuevo vehículo</button>
      </Link>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Patente</th>
            <th>Año</th>
            <th>Capacidad (kg)</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {vehiculos.map((v) => (
            <tr key={v.id}>
              <td>{v.marca}</td>
              <td>{v.modelo}</td>
              <td>{v.patente}</td>
              <td>{v.anio}</td>
              <td>{Number(v.capacidadCarga)}</td>
              <td className="acciones">
                <Link to={`/viajes?vehiculoId=${v.id}`}>
                  <button className="chico">Viajes</button>
                </Link>
                <Link to={`/vehiculos/${v.id}`}>
                  <button className="chico secundario">Editar</button>
                </Link>
                <button className="chico peligro" onClick={() => eliminar(v)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {vehiculos.length === 0 && (
            <tr>
              <td colSpan={6}>No hay vehículos cargados</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}

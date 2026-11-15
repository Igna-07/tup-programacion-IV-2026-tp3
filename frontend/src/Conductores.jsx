import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";
import { formatearFecha, hoy } from "./utils";

export function Conductores() {
  const [conductores, setConductores] = useState([]);
  const [error, setError] = useState(null);
  const { fetchAuth } = useAuth();

  const obtenerConductores = useCallback(async () => {
    const response = await fetchAuth(`${API_URL}/conductores`);

    if (!response.ok) {
      setError("No se pudieron cargar los conductores");
      setConductores([]);
      return;
    }

    setConductores(await response.json());
  }, [fetchAuth]);

  useEffect(() => {
    obtenerConductores();
  }, [obtenerConductores]);

  const eliminar = async (conductor) => {
    if (!confirm(`¿Eliminar a ${conductor.nombre} ${conductor.apellido}?`)) return;

    setError(null);
    const response = await fetchAuth(`${API_URL}/conductores/${conductor.id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setError(mensajeError(await response.json()));
      return;
    }

    obtenerConductores();
  };

  return (
    <>
      <h1>Conductores</h1>

      <Link to="/conductores/nuevo">
        <button>Nuevo conductor</button>
      </Link>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Apellido</th>
            <th>Nombre</th>
            <th>DNI</th>
            <th>Licencia</th>
            <th>Alta licencia</th>
            <th>Vencimiento</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {conductores.map((c) => (
            <tr key={c.id}>
              <td>{c.apellido}</td>
              <td>{c.nombre}</td>
              <td>{c.dni}</td>
              <td>{c.numeroLicencia}</td>
              <td>{formatearFecha(c.fechaAltaLicencia)}</td>
              <td className={c.fechaVencimientoLicencia < hoy() ? "error" : ""}>
                {formatearFecha(c.fechaVencimientoLicencia)}
                {c.fechaVencimientoLicencia < hoy() && " (vencida)"}
              </td>
              <td className="acciones">
                <Link to={`/viajes?conductorId=${c.id}`}>
                  <button className="chico">Viajes</button>
                </Link>
                <Link to={`/conductores/${c.id}`}>
                  <button className="chico secundario">Editar</button>
                </Link>
                <button className="chico peligro" onClick={() => eliminar(c)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {conductores.length === 0 && (
            <tr>
              <td colSpan={7}>No hay conductores cargados</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}

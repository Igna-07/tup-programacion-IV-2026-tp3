import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";

const anioActual = new Date().getFullYear();

// Sirve para crear (sin id) y para modificar (con id)
export function VehiculoForm() {
  const { id } = useParams();
  const [vehiculo, setVehiculo] = useState({
    marca: "",
    modelo: "",
    patente: "",
    anio: "",
    capacidadCarga: "",
  });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const navigate = useNavigate();
  const { fetchAuth } = useAuth();

  // Si estoy editando cargo los datos del vehiculo
  useEffect(() => {
    if (!id) return;
    fetchAuth(`${API_URL}/vehiculos/${id}`).then(async (response) => {
      if (!response.ok) {
        setErrorApi("No se encontró el vehículo");
        return;
      }
      const v = await response.json();
      setVehiculo({ ...v, capacidadCarga: Number(v.capacidadCarga) });
    });
  }, [id, fetchAuth]);

  const validar = () => {
    const e = {};
    if (!vehiculo.marca.trim()) e.marca = "La marca es obligatoria";
    if (!vehiculo.modelo.trim()) e.modelo = "El modelo es obligatorio";

    const patente = vehiculo.patente.trim().toUpperCase();
    if (!patente) e.patente = "La patente es obligatoria";
    else if (!/^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/.test(patente))
      e.patente = "Formato ABC123 o AB123CD";

    const anio = Number(vehiculo.anio);
    if (!vehiculo.anio) e.anio = "El año es obligatorio";
    else if (!Number.isInteger(anio) || anio < 1950 || anio > anioActual + 1)
      e.anio = `Tiene que estar entre 1950 y ${anioActual + 1}`;

    if (!vehiculo.capacidadCarga) e.capacidadCarga = "La capacidad es obligatoria";
    else if (Number(vehiculo.capacidadCarga) <= 0)
      e.capacidadCarga = "Tiene que ser mayor a 0";

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);
    if (!validar()) return;

    const response = await fetchAuth(
      id ? `${API_URL}/vehiculos/${id}` : `${API_URL}/vehiculos`,
      {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marca: vehiculo.marca.trim(),
          modelo: vehiculo.modelo.trim(),
          patente: vehiculo.patente.trim().toUpperCase(),
          anio: Number(vehiculo.anio),
          capacidadCarga: Number(vehiculo.capacidadCarga),
        }),
      },
    );

    if (!response.ok) {
      setErrorApi(mensajeError(await response.json()));
      return;
    }

    navigate("/vehiculos");
  };

  const cambiar = (campo) => (e) =>
    setVehiculo((v) => ({ ...v, [campo]: e.target.value }));

  return (
    <>
      <h2>{id ? "Modificar vehículo" : "Nuevo vehículo"}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="marca">Marca:</label>
        <input id="marca" value={vehiculo.marca} onChange={cambiar("marca")} />
        {errores.marca && <p className="error">{errores.marca}</p>}

        <label htmlFor="modelo">Modelo:</label>
        <input id="modelo" value={vehiculo.modelo} onChange={cambiar("modelo")} />
        {errores.modelo && <p className="error">{errores.modelo}</p>}

        <label htmlFor="patente">Patente:</label>
        <input
          id="patente"
          placeholder="AB123CD"
          value={vehiculo.patente}
          onChange={cambiar("patente")}
        />
        {errores.patente && <p className="error">{errores.patente}</p>}

        <label htmlFor="anio">Año:</label>
        <input
          id="anio"
          type="number"
          value={vehiculo.anio}
          onChange={cambiar("anio")}
        />
        {errores.anio && <p className="error">{errores.anio}</p>}

        <label htmlFor="capacidad">Capacidad de carga (kg):</label>
        <input
          id="capacidad"
          type="number"
          min={0}
          value={vehiculo.capacidadCarga}
          onChange={cambiar("capacidadCarga")}
        />
        {errores.capacidadCarga && (
          <p className="error">{errores.capacidadCarga}</p>
        )}

        {errorApi && <p className="error">{errorApi}</p>}

        <div className="botones">
          <button type="submit">Guardar</button>
          <Link to="/vehiculos">
            <button type="button" className="secundario">
              Volver
            </button>
          </Link>
        </div>
      </form>
    </>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";

const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ ]+$/;

// Sirve para crear (sin id) y para modificar (con id)
export function ConductorForm() {
  const { id } = useParams();
  const [conductor, setConductor] = useState({
    nombre: "",
    apellido: "",
    dni: "",
    numeroLicencia: "",
    fechaAltaLicencia: "",
    fechaVencimientoLicencia: "",
  });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const navigate = useNavigate();
  const { fetchAuth } = useAuth();

  useEffect(() => {
    if (!id) return;
    fetchAuth(`${API_URL}/conductores/${id}`).then(async (response) => {
      if (!response.ok) {
        setErrorApi("No se encontró el conductor");
        return;
      }
      setConductor(await response.json());
    });
  }, [id, fetchAuth]);

  const validar = () => {
    const e = {};
    if (!conductor.nombre.trim()) e.nombre = "El nombre es obligatorio";
    else if (!soloLetras.test(conductor.nombre.trim()))
      e.nombre = "Solo letras";

    if (!conductor.apellido.trim()) e.apellido = "El apellido es obligatorio";
    else if (!soloLetras.test(conductor.apellido.trim()))
      e.apellido = "Solo letras";

    if (!/^\d{7,8}$/.test(conductor.dni.trim()))
      e.dni = "El DNI tiene que tener 7 u 8 números, sin puntos";

    if (!/^[a-zA-Z0-9]{4,20}$/.test(conductor.numeroLicencia.trim()))
      e.numeroLicencia = "Entre 4 y 20 letras o números";

    if (!conductor.fechaAltaLicencia)
      e.fechaAltaLicencia = "La fecha de alta es obligatoria";

    if (!conductor.fechaVencimientoLicencia)
      e.fechaVencimientoLicencia = "La fecha de vencimiento es obligatoria";
    else if (conductor.fechaVencimientoLicencia <= conductor.fechaAltaLicencia)
      e.fechaVencimientoLicencia = "Tiene que ser posterior a la fecha de alta";

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);
    if (!validar()) return;

    const response = await fetchAuth(
      id ? `${API_URL}/conductores/${id}` : `${API_URL}/conductores`,
      {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: conductor.nombre.trim(),
          apellido: conductor.apellido.trim(),
          dni: conductor.dni.trim(),
          numeroLicencia: conductor.numeroLicencia.trim(),
          fechaAltaLicencia: conductor.fechaAltaLicencia,
          fechaVencimientoLicencia: conductor.fechaVencimientoLicencia,
        }),
      },
    );

    if (!response.ok) {
      setErrorApi(mensajeError(await response.json()));
      return;
    }

    navigate("/conductores");
  };

  const cambiar = (campo) => (e) =>
    setConductor((c) => ({ ...c, [campo]: e.target.value }));

  return (
    <>
      <h2>{id ? "Modificar conductor" : "Nuevo conductor"}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="nombre">Nombre:</label>
        <input id="nombre" value={conductor.nombre} onChange={cambiar("nombre")} />
        {errores.nombre && <p className="error">{errores.nombre}</p>}

        <label htmlFor="apellido">Apellido:</label>
        <input
          id="apellido"
          value={conductor.apellido}
          onChange={cambiar("apellido")}
        />
        {errores.apellido && <p className="error">{errores.apellido}</p>}

        <label htmlFor="dni">Número de documento:</label>
        <input id="dni" value={conductor.dni} onChange={cambiar("dni")} />
        {errores.dni && <p className="error">{errores.dni}</p>}

        <label htmlFor="licencia">Número de licencia:</label>
        <input
          id="licencia"
          value={conductor.numeroLicencia}
          onChange={cambiar("numeroLicencia")}
        />
        {errores.numeroLicencia && (
          <p className="error">{errores.numeroLicencia}</p>
        )}

        <label htmlFor="alta">Fecha de alta de licencia:</label>
        <input
          id="alta"
          type="date"
          value={conductor.fechaAltaLicencia}
          onChange={cambiar("fechaAltaLicencia")}
        />
        {errores.fechaAltaLicencia && (
          <p className="error">{errores.fechaAltaLicencia}</p>
        )}

        <label htmlFor="vencimiento">Fecha de vencimiento de licencia:</label>
        <input
          id="vencimiento"
          type="date"
          value={conductor.fechaVencimientoLicencia}
          onChange={cambiar("fechaVencimientoLicencia")}
        />
        {errores.fechaVencimientoLicencia && (
          <p className="error">{errores.fechaVencimientoLicencia}</p>
        )}

        {errorApi && <p className="error">{errorApi}</p>}

        <div className="botones">
          <button type="submit">Guardar</button>
          <Link to="/conductores">
            <button type="button" className="secundario">
              Volver
            </button>
          </Link>
        </div>
      </form>
    </>
  );
}

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { API_URL, mensajeError, useAuth } from "./Auth";

// Registro de un viaje asociando un vehiculo y un conductor
// Sirve para crear (sin id) y para modificar (con id)
export function ViajeForm() {
  const { id } = useParams();
  const [viaje, setViaje] = useState({
    vehiculoId: "",
    conductorId: "",
    fechaSalida: "",
    fechaLlegada: "",
    origen: "",
    destino: "",
    kilometros: "",
    observaciones: "",
  });
  const [vehiculos, setVehiculos] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const navigate = useNavigate();
  const { fetchAuth } = useAuth();

  useEffect(() => {
    fetchAuth(`${API_URL}/vehiculos`).then(async (r) => {
      if (r.ok) setVehiculos(await r.json());
    });
    fetchAuth(`${API_URL}/conductores`).then(async (r) => {
      if (r.ok) setConductores(await r.json());
    });
  }, [fetchAuth]);

  // Si estoy editando cargo los datos del viaje
  useEffect(() => {
    if (!id) return;
    fetchAuth(`${API_URL}/viajes/${id}`).then(async (response) => {
      if (!response.ok) {
        setErrorApi("No se encontró el viaje");
        return;
      }
      const v = await response.json();
      setViaje({
        vehiculoId: String(v.vehiculoId),
        conductorId: String(v.conductorId),
        fechaSalida: v.fechaSalida,
        fechaLlegada: v.fechaLlegada,
        origen: v.origen,
        destino: v.destino,
        kilometros: Number(v.kilometros),
        observaciones: v.observaciones || "",
      });
    });
  }, [id, fetchAuth]);

  const validar = () => {
    const e = {};
    if (!viaje.vehiculoId) e.vehiculoId = "Seleccioná un vehículo";
    if (!viaje.conductorId) e.conductorId = "Seleccioná un conductor";
    if (!viaje.fechaSalida) e.fechaSalida = "La fecha de salida es obligatoria";
    if (!viaje.fechaLlegada) e.fechaLlegada = "La fecha de llegada es obligatoria";
    else if (viaje.fechaLlegada < viaje.fechaSalida)
      e.fechaLlegada = "La llegada no puede ser antes de la salida";
    if (!viaje.origen.trim()) e.origen = "El origen es obligatorio";
    if (!viaje.destino.trim()) e.destino = "El destino es obligatorio";
    if (!viaje.kilometros) e.kilometros = "Los kilómetros son obligatorios";
    else if (Number(viaje.kilometros) <= 0)
      e.kilometros = "Tienen que ser mayores a 0";
    if (viaje.observaciones.length > 255)
      e.observaciones = "Máximo 255 caracteres";

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);
    if (!validar()) return;

    const response = await fetchAuth(
      id ? `${API_URL}/viajes/${id}` : `${API_URL}/viajes`,
      {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...viaje,
          vehiculoId: Number(viaje.vehiculoId),
          conductorId: Number(viaje.conductorId),
          kilometros: Number(viaje.kilometros),
          origen: viaje.origen.trim(),
          destino: viaje.destino.trim(),
          observaciones: viaje.observaciones.trim(),
        }),
      },
    );

    if (!response.ok) {
      setErrorApi(mensajeError(await response.json()));
      return;
    }

    navigate("/viajes");
  };

  const cambiar = (campo) => (e) =>
    setViaje((v) => ({ ...v, [campo]: e.target.value }));

  return (
    <>
      <h2>{id ? "Modificar viaje" : "Registrar viaje"}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="vehiculo">Vehículo:</label>
        <select id="vehiculo" value={viaje.vehiculoId} onChange={cambiar("vehiculoId")}>
          <option value="">Seleccione un vehículo</option>
          {vehiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.marca} {v.modelo} ({v.patente})
            </option>
          ))}
        </select>
        {errores.vehiculoId && <p className="error">{errores.vehiculoId}</p>}

        <label htmlFor="conductor">Conductor:</label>
        <select
          id="conductor"
          value={viaje.conductorId}
          onChange={cambiar("conductorId")}
        >
          <option value="">Seleccione un conductor</option>
          {conductores.map((c) => (
            <option key={c.id} value={c.id}>
              {c.apellido}, {c.nombre}
            </option>
          ))}
        </select>
        {errores.conductorId && <p className="error">{errores.conductorId}</p>}

        <label htmlFor="salida">Fecha de salida:</label>
        <input
          id="salida"
          type="date"
          value={viaje.fechaSalida}
          onChange={cambiar("fechaSalida")}
        />
        {errores.fechaSalida && <p className="error">{errores.fechaSalida}</p>}

        <label htmlFor="llegada">Fecha de llegada:</label>
        <input
          id="llegada"
          type="date"
          value={viaje.fechaLlegada}
          onChange={cambiar("fechaLlegada")}
        />
        {errores.fechaLlegada && <p className="error">{errores.fechaLlegada}</p>}

        <label htmlFor="origen">Origen:</label>
        <input id="origen" value={viaje.origen} onChange={cambiar("origen")} />
        {errores.origen && <p className="error">{errores.origen}</p>}

        <label htmlFor="destino">Destino:</label>
        <input id="destino" value={viaje.destino} onChange={cambiar("destino")} />
        {errores.destino && <p className="error">{errores.destino}</p>}

        <label htmlFor="km">Kilómetros:</label>
        <input
          id="km"
          type="number"
          min={0}
          value={viaje.kilometros}
          onChange={cambiar("kilometros")}
        />
        {errores.kilometros && <p className="error">{errores.kilometros}</p>}

        <label htmlFor="obs">Observaciones:</label>
        <textarea
          id="obs"
          rows={3}
          value={viaje.observaciones}
          onChange={cambiar("observaciones")}
        />
        {errores.observaciones && (
          <p className="error">{errores.observaciones}</p>
        )}

        {errorApi && <p className="error">{errorApi}</p>}

        <div className="botones">
          <button type="submit">Guardar</button>
          <Link to="/viajes">
            <button type="button" className="secundario">
              Volver
            </button>
          </Link>
        </div>
      </form>
    </>
  );
}

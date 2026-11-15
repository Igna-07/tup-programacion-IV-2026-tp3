import { Link } from "react-router";
import { useAuth } from "./Auth";

// Pagina principal publica
export function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <h1>Transporte</h1>
      <p className="centrado">
        Sistema para registrar los vehículos de la empresa, sus conductores y
        los viajes realizados.
      </p>

      <div className="tarjetas">
        <div className="tarjeta">
          <h3>Vehículos</h3>
          <p>Alta, modificación y baja de la flota.</p>
        </div>
        <div className="tarjeta">
          <h3>Conductores</h3>
          <p>Datos de cada conductor y su licencia.</p>
        </div>
        <div className="tarjeta">
          <h3>Viajes</h3>
          <p>Carga de viajes, historial y kilómetros recorridos.</p>
        </div>
      </div>

      {!isAuthenticated && (
        <p className="centrado">
          Para usar el sistema <Link to="/login">ingresá</Link> o{" "}
          <Link to="/registro">creá una cuenta</Link>.
        </p>
      )}
    </>
  );
}

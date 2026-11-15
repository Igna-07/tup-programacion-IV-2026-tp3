import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "./Auth";

export function Layout() {
  const { isAuthenticated, nombre, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const activo = (ruta) =>
    ruta === "/" ? (pathname === "/" ? "active" : "") : pathname.startsWith(ruta) ? "active" : "";

  return (
    <main>
      <nav>
        <ul>
          <li className={activo("/")}>
            <Link to="/">Inicio</Link>
          </li>
          {isAuthenticated ? (
            <>
              <li className={activo("/vehiculos")}>
                <Link to="/vehiculos">Vehículos</Link>
              </li>
              <li className={activo("/conductores")}>
                <Link to="/conductores">Conductores</Link>
              </li>
              <li className={activo("/viajes")}>
                <Link to="/viajes">Viajes</Link>
              </li>
              <li className="usuario">Hola, {nombre}</li>
              <button
                className="secundario"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                Salir
              </button>
            </>
          ) : (
            <>
              <li className={activo("/login")}>
                <Link to="/login">Ingresar</Link>
              </li>
              <li className={activo("/registro")}>
                <Link to="/registro">Registrarse</Link>
              </li>
            </>
          )}
        </ul>
      </nav>
      <Outlet />
    </main>
  );
}

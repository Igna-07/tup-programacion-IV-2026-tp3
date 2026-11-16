import { Link, Outlet } from "react-router";
import { useAuth } from "./Auth";

// Protege las rutas que necesitan sesion iniciada
export function AuthLayout() {
  const { isAuthenticated, error } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="aviso">
        {error && <p className="error">{error}</p>}
        <p>Tenés que iniciar sesión para ver esta página.</p>
        <Link to="/login">Ir a ingresar</Link>
      </div>
    );
  }

  return <Outlet />;
}

import { createContext, useCallback, useContext, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const API_URL = "http://localhost:3000";

// Contexto para compartir el estado de autenticacion
const AuthContext = createContext(null);

// Hook personalizado para acceder al contexto de auth
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  return useContext(AuthContext);
};

// Arma un texto con los errores que devuelve la API
// eslint-disable-next-line react-refresh/only-export-components
export function mensajeError(data) {
  if (data?.errores) {
    return data.errores.map((e) => e.msg).join(". ");
  }
  return data?.mensaje || "Ocurrió un error";
}

export const AuthProvider = ({ children }) => {
  // Guardo la sesion en localStorage para no perderla al recargar
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [nombre, setNombre] = useState(() => localStorage.getItem("nombre"));
  const [error, setError] = useState(null);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const session = await response.json();

      if (!response.ok) {
        throw new Error(mensajeError(session));
      }

      setToken(session.token);
      setNombre(session.nombre);
      localStorage.setItem("token", session.token);
      localStorage.setItem("nombre", session.nombre);
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setNombre(null);
    setError(null);
    localStorage.removeItem("token");
    localStorage.removeItem("nombre");
  }, []);

  const fetchAuth = useCallback(
    async (url, options = {}) => {
      if (!token) {
        throw new Error("No esta iniciada la sesion");
      }

      const response = await fetch(url, {
        ...options,
        headers: { ...options.headers, Authorization: `Bearer ${token}` },
      });

      // Si el token vencio (4 horas) cierro la sesion
      if (response.status === 401) {
        logout();
      }

      return response;
    },
    [token, logout],
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        nombre,
        error,
        isAuthenticated: !!token,
        login,
        logout,
        fetchAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "./Auth";

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const { error, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState({});
  const navigate = useNavigate();

  const validar = () => {
    const e = {};
    if (!email.trim()) e.email = "El email es obligatorio";
    else if (!regexEmail.test(email)) e.email = "El email no es válido";
    if (!password) e.password = "La contraseña es obligatoria";
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    const res = await login(email.trim(), password);
    if (res.success) {
      navigate("/vehiculos");
    }
  };

  return (
    <>
      <h2>Ingresar</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errores.email && <p className="error">{errores.email}</p>}

        <label htmlFor="password">Contraseña:</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {errores.password && <p className="error">{errores.password}</p>}

        {error && <p className="error">{error}</p>}

        <div className="botones">
          <button type="submit">Ingresar</button>
        </div>
        <p>
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </form>
    </>
  );
}

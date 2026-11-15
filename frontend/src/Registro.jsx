import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { API_URL, mensajeError } from "./Auth";

const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Registro() {
  const [usuario, setUsuario] = useState({
    nombre: "",
    email: "",
    password: "",
    repetir: "",
  });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const navigate = useNavigate();

  const validar = () => {
    const e = {};
    if (!usuario.nombre.trim()) e.nombre = "El nombre es obligatorio";
    else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{2,50}$/.test(usuario.nombre.trim()))
      e.nombre = "Solo letras, entre 2 y 50 caracteres";

    if (!usuario.email.trim()) e.email = "El email es obligatorio";
    else if (!regexEmail.test(usuario.email)) e.email = "El email no es válido";

    if (usuario.password.length < 8)
      e.password = "Mínimo 8 caracteres";
    else if (!/[a-z]/.test(usuario.password) || !/\d/.test(usuario.password))
      e.password = "Tiene que tener al menos una letra minúscula y un número";

    if (usuario.repetir !== usuario.password)
      e.repetir = "Las contraseñas no coinciden";

    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorApi(null);
    if (!validar()) return;

    const response = await fetch(`${API_URL}/auth/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: usuario.nombre.trim(),
        email: usuario.email.trim(),
        password: usuario.password,
      }),
    });

    if (!response.ok) {
      setErrorApi(mensajeError(await response.json()));
      return;
    }

    alert("Usuario creado, ya podés ingresar");
    navigate("/login");
  };

  const cambiar = (campo) => (e) =>
    setUsuario((u) => ({ ...u, [campo]: e.target.value }));

  return (
    <>
      <h2>Crear cuenta</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="nombre">Nombre:</label>
        <input id="nombre" value={usuario.nombre} onChange={cambiar("nombre")} />
        {errores.nombre && <p className="error">{errores.nombre}</p>}

        <label htmlFor="email">Email:</label>
        <input
          id="email"
          type="email"
          value={usuario.email}
          onChange={cambiar("email")}
        />
        {errores.email && <p className="error">{errores.email}</p>}

        <label htmlFor="password">Contraseña:</label>
        <input
          id="password"
          type="password"
          value={usuario.password}
          onChange={cambiar("password")}
        />
        {errores.password && <p className="error">{errores.password}</p>}

        <label htmlFor="repetir">Repetir contraseña:</label>
        <input
          id="repetir"
          type="password"
          value={usuario.repetir}
          onChange={cambiar("repetir")}
        />
        {errores.repetir && <p className="error">{errores.repetir}</p>}

        {errorApi && <p className="error">{errorApi}</p>}

        <div className="botones">
          <button type="submit">Registrarme</button>
        </div>
        <p>
          ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
        </p>
      </form>
    </>
  );
}

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import { AuthProvider } from "./Auth";
import { AuthLayout } from "./AuthLayout";
import { Layout } from "./Layout";
import { Home } from "./Home";
import { Login } from "./Login";
import { Registro } from "./Registro";
import { Vehiculos } from "./Vehiculos";
import { VehiculoForm } from "./VehiculoForm";
import { Conductores } from "./Conductores";
import { ConductorForm } from "./ConductorForm";
import { Viajes } from "./Viajes";
import { ViajeForm } from "./ViajeForm";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="registro" element={<Registro />} />

            <Route element={<AuthLayout />}>
              <Route path="vehiculos" element={<Vehiculos />} />
              <Route path="vehiculos/nuevo" element={<VehiculoForm />} />
              <Route path="vehiculos/:id" element={<VehiculoForm />} />
              <Route path="conductores" element={<Conductores />} />
              <Route path="conductores/nuevo" element={<ConductorForm />} />
              <Route path="conductores/:id" element={<ConductorForm />} />
              <Route path="viajes" element={<Viajes />} />
              <Route path="viajes/nuevo" element={<ViajeForm />} />
              <Route path="viajes/:id" element={<ViajeForm />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
);

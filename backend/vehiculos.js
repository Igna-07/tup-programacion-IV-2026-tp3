import express from "express";
import { db } from "./db.js";
import {
  validarAutenticacion,
  validarId,
  validarVehiculo,
  verificarValidaciones,
} from "./validaciones.js";
import { obtenerViajes } from "./viajes.js";

const router = express.Router();

const camposVehiculo =
  "id, marca, modelo, patente, anio, capacidad_carga AS capacidadCarga";

// Listado de vehiculos
router.get("/", validarAutenticacion, async (req, res) => {
  const [vehiculos] = await db.execute(
    `SELECT ${camposVehiculo} FROM vehiculos ORDER BY marca, modelo`,
  );
  res.json(vehiculos);
});

// Detalle de vehiculo
router.get(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [vehiculos] = await db.execute(
      `SELECT ${camposVehiculo} FROM vehiculos WHERE id=?`,
      [id],
    );

    if (vehiculos.length === 0) {
      return res.status(404).json({ mensaje: "Vehiculo no encontrado" });
    }

    res.json(vehiculos[0]);
  },
);

// Crear vehiculo
router.post(
  "/",
  validarAutenticacion,
  validarVehiculo,
  verificarValidaciones,
  async (req, res) => {
    const { marca, modelo, patente, anio, capacidadCarga } = req.body;

    const [existe] = await db.execute(
      "SELECT id FROM vehiculos WHERE patente=?",
      [patente],
    );
    if (existe.length > 0) {
      return res
        .status(400)
        .json({ mensaje: "Ya existe un vehiculo con esa patente" });
    }

    const [result] = await db.execute(
      "INSERT INTO vehiculos (marca, modelo, patente, anio, capacidad_carga) VALUES (?,?,?,?,?)",
      [marca, modelo, patente, anio, capacidadCarga],
    );

    res
      .status(201)
      .json({ id: result.insertId, marca, modelo, patente, anio, capacidadCarga });
  },
);

// Modificar vehiculo
router.put(
  "/:id",
  validarAutenticacion,
  validarId,
  validarVehiculo,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const { marca, modelo, patente, anio, capacidadCarga } = req.body;

    const [vehiculos] = await db.execute("SELECT id FROM vehiculos WHERE id=?", [
      id,
    ]);
    if (vehiculos.length === 0) {
      return res.status(404).json({ mensaje: "Vehiculo no encontrado" });
    }

    // La patente no puede repetirse con otro vehiculo
    const [existe] = await db.execute(
      "SELECT id FROM vehiculos WHERE patente=? AND id<>?",
      [patente, id],
    );
    if (existe.length > 0) {
      return res
        .status(400)
        .json({ mensaje: "Ya existe un vehiculo con esa patente" });
    }

    await db.execute(
      "UPDATE vehiculos SET marca=?, modelo=?, patente=?, anio=?, capacidad_carga=? WHERE id=?",
      [marca, modelo, patente, anio, capacidadCarga, id],
    );

    res.json({ id, marca, modelo, patente, anio, capacidadCarga });
  },
);

// Eliminar vehiculo
router.delete(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [vehiculos] = await db.execute("SELECT id FROM vehiculos WHERE id=?", [
      id,
    ]);
    if (vehiculos.length === 0) {
      return res.status(404).json({ mensaje: "Vehiculo no encontrado" });
    }

    // No se puede borrar si tiene viajes cargados
    const [viajes] = await db.execute(
      "SELECT id FROM viajes WHERE vehiculo_id=? LIMIT 1",
      [id],
    );
    if (viajes.length > 0) {
      return res
        .status(400)
        .json({ mensaje: "No se puede eliminar, el vehiculo tiene viajes" });
    }

    await db.execute("DELETE FROM vehiculos WHERE id=?", [id]);
    res.json({ mensaje: "Vehiculo eliminado" });
  },
);

// Historial de viajes del vehiculo y total de kilometros
router.get(
  "/:id/viajes",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [vehiculos] = await db.execute("SELECT id FROM vehiculos WHERE id=?", [
      id,
    ]);
    if (vehiculos.length === 0) {
      return res.status(404).json({ mensaje: "Vehiculo no encontrado" });
    }

    res.json(await obtenerViajes({ vehiculoId: id }));
  },
);

export default router;

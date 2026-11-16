import express from "express";
import { db } from "./db.js";
import {
  validarAutenticacion,
  validarFiltrosViajes,
  validarId,
  validarViaje,
  verificarValidaciones,
} from "./validaciones.js";

const router = express.Router();

const sqlViajes =
  "SELECT v.id, v.vehiculo_id AS vehiculoId, v.conductor_id AS conductorId, " +
  "v.fecha_salida AS fechaSalida, v.fecha_llegada AS fechaLlegada, " +
  "v.origen, v.destino, v.kilometros, v.observaciones, " +
  "CONCAT(ve.marca, ' ', ve.modelo, ' (', ve.patente, ')') AS vehiculo, " +
  "CONCAT(c.apellido, ', ', c.nombre) AS conductor " +
  "FROM viajes v " +
  "JOIN vehiculos ve ON v.vehiculo_id = ve.id " +
  "JOIN conductores c ON v.conductor_id = c.id";

// Devuelve los viajes filtrados y el total de kilometros
// Se usa tambien desde vehiculos.js y conductores.js
export async function obtenerViajes({ vehiculoId, conductorId } = {}) {
  const filtros = [];
  const parametros = [];

  if (vehiculoId) {
    filtros.push("v.vehiculo_id = ?");
    parametros.push(Number(vehiculoId));
  }
  if (conductorId) {
    filtros.push("v.conductor_id = ?");
    parametros.push(Number(conductorId));
  }

  let sql = sqlViajes;
  if (filtros.length > 0) {
    sql += " WHERE " + filtros.join(" AND ");
  }
  sql += " ORDER BY v.fecha_salida DESC";

  const [viajes] = await db.execute(sql, parametros);

  const suma = viajes.reduce((t, v) => t + Number(v.kilometros), 0);
  // Redondeo a 2 decimales para evitar cosas como 460.30000000000004
  const totalKilometros = Math.round(suma * 100) / 100;

  return { viajes, totalKilometros };
}

// Verifica que existan el vehiculo y el conductor, y que la licencia este vigente
async function verificarViaje(req, res) {
  const { vehiculoId, conductorId, fechaSalida, fechaLlegada } = req.body;

  const [vehiculos] = await db.execute("SELECT id FROM vehiculos WHERE id=?", [
    vehiculoId,
  ]);
  if (vehiculos.length === 0) {
    res.status(404).json({ mensaje: "Vehiculo no encontrado" });
    return false;
  }

  const [conductores] = await db.execute(
    "SELECT fecha_alta_licencia, fecha_vencimiento_licencia FROM conductores WHERE id=?",
    [conductorId],
  );
  if (conductores.length === 0) {
    res.status(404).json({ mensaje: "Conductor no encontrado" });
    return false;
  }

  // Las fechas vienen como texto YYYY-MM-DD, se pueden comparar directo
  const { fecha_alta_licencia, fecha_vencimiento_licencia } = conductores[0];
  if (
    fechaSalida < fecha_alta_licencia ||
    fechaLlegada > fecha_vencimiento_licencia
  ) {
    res.status(400).json({
      mensaje: "La licencia del conductor no esta vigente en esas fechas",
    });
    return false;
  }

  return true;
}

// Listado de viajes (se puede filtrar por vehiculo o conductor)
router.get(
  "/",
  validarAutenticacion,
  validarFiltrosViajes,
  verificarValidaciones,
  async (req, res) => {
    const { vehiculoId, conductorId } = req.query;
    res.json(await obtenerViajes({ vehiculoId, conductorId }));
  },
);

// Detalle de viaje
router.get(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [viajes] = await db.execute(sqlViajes + " WHERE v.id = ?", [id]);

    if (viajes.length === 0) {
      return res.status(404).json({ mensaje: "Viaje no encontrado" });
    }

    res.json(viajes[0]);
  },
);

// Registrar viaje
router.post(
  "/",
  validarAutenticacion,
  validarViaje,
  verificarValidaciones,
  async (req, res) => {
    if (!(await verificarViaje(req, res))) return;

    const {
      vehiculoId,
      conductorId,
      fechaSalida,
      fechaLlegada,
      origen,
      destino,
      kilometros,
      observaciones,
    } = req.body;

    const [result] = await db.execute(
      "INSERT INTO viajes (vehiculo_id, conductor_id, fecha_salida, fecha_llegada, origen, destino, kilometros, observaciones) VALUES (?,?,?,?,?,?,?,?)",
      [
        vehiculoId,
        conductorId,
        fechaSalida,
        fechaLlegada,
        origen,
        destino,
        kilometros,
        observaciones || null,
      ],
    );

    res.status(201).json({ id: result.insertId, ...req.body });
  },
);

// Modificar viaje
router.put(
  "/:id",
  validarAutenticacion,
  validarId,
  validarViaje,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [existe] = await db.execute("SELECT id FROM viajes WHERE id=?", [id]);
    if (existe.length === 0) {
      return res.status(404).json({ mensaje: "Viaje no encontrado" });
    }

    if (!(await verificarViaje(req, res))) return;

    const {
      vehiculoId,
      conductorId,
      fechaSalida,
      fechaLlegada,
      origen,
      destino,
      kilometros,
      observaciones,
    } = req.body;

    await db.execute(
      "UPDATE viajes SET vehiculo_id=?, conductor_id=?, fecha_salida=?, fecha_llegada=?, origen=?, destino=?, kilometros=?, observaciones=? WHERE id=?",
      [
        vehiculoId,
        conductorId,
        fechaSalida,
        fechaLlegada,
        origen,
        destino,
        kilometros,
        observaciones || null,
        id,
      ],
    );

    res.json({ id, ...req.body });
  },
);

// Eliminar viaje
router.delete(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [result] = await db.execute("DELETE FROM viajes WHERE id=?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Viaje no encontrado" });
    }

    res.json({ mensaje: "Viaje eliminado" });
  },
);

export default router;

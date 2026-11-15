import express from "express";
import { db } from "./db.js";
import {
  validarAutenticacion,
  validarConductor,
  validarId,
  verificarValidaciones,
} from "./validaciones.js";
import { obtenerViajes } from "./viajes.js";

const router = express.Router();

const camposConductor =
  "id, nombre, apellido, dni, numero_licencia AS numeroLicencia, " +
  "fecha_alta_licencia AS fechaAltaLicencia, " +
  "fecha_vencimiento_licencia AS fechaVencimientoLicencia";

// Busca si hay otro conductor con el mismo dni o licencia
async function buscarDuplicado(dni, numeroLicencia, id = 0) {
  const [existe] = await db.execute(
    "SELECT id FROM conductores WHERE (dni=? OR numero_licencia=?) AND id<>?",
    [dni, numeroLicencia, id],
  );
  return existe.length > 0;
}

// Listado de conductores
router.get("/", validarAutenticacion, async (req, res) => {
  const [conductores] = await db.execute(
    `SELECT ${camposConductor} FROM conductores ORDER BY apellido, nombre`,
  );
  res.json(conductores);
});

// Detalle de conductor
router.get(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [conductores] = await db.execute(
      `SELECT ${camposConductor} FROM conductores WHERE id=?`,
      [id],
    );

    if (conductores.length === 0) {
      return res.status(404).json({ mensaje: "Conductor no encontrado" });
    }

    res.json(conductores[0]);
  },
);

// Crear conductor
router.post(
  "/",
  validarAutenticacion,
  validarConductor,
  verificarValidaciones,
  async (req, res) => {
    const {
      nombre,
      apellido,
      dni,
      numeroLicencia,
      fechaAltaLicencia,
      fechaVencimientoLicencia,
    } = req.body;

    if (await buscarDuplicado(dni, numeroLicencia)) {
      return res
        .status(400)
        .json({ mensaje: "Ya existe un conductor con ese DNI o licencia" });
    }

    const [result] = await db.execute(
      "INSERT INTO conductores (nombre, apellido, dni, numero_licencia, fecha_alta_licencia, fecha_vencimiento_licencia) VALUES (?,?,?,?,?,?)",
      [
        nombre,
        apellido,
        dni,
        numeroLicencia,
        fechaAltaLicencia,
        fechaVencimientoLicencia,
      ],
    );

    res.status(201).json({
      id: result.insertId,
      nombre,
      apellido,
      dni,
      numeroLicencia,
      fechaAltaLicencia,
      fechaVencimientoLicencia,
    });
  },
);

// Modificar conductor
router.put(
  "/:id",
  validarAutenticacion,
  validarId,
  validarConductor,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);
    const {
      nombre,
      apellido,
      dni,
      numeroLicencia,
      fechaAltaLicencia,
      fechaVencimientoLicencia,
    } = req.body;

    const [conductores] = await db.execute(
      "SELECT id FROM conductores WHERE id=?",
      [id],
    );
    if (conductores.length === 0) {
      return res.status(404).json({ mensaje: "Conductor no encontrado" });
    }

    if (await buscarDuplicado(dni, numeroLicencia, id)) {
      return res
        .status(400)
        .json({ mensaje: "Ya existe un conductor con ese DNI o licencia" });
    }

    await db.execute(
      "UPDATE conductores SET nombre=?, apellido=?, dni=?, numero_licencia=?, fecha_alta_licencia=?, fecha_vencimiento_licencia=? WHERE id=?",
      [
        nombre,
        apellido,
        dni,
        numeroLicencia,
        fechaAltaLicencia,
        fechaVencimientoLicencia,
        id,
      ],
    );

    res.json({
      id,
      nombre,
      apellido,
      dni,
      numeroLicencia,
      fechaAltaLicencia,
      fechaVencimientoLicencia,
    });
  },
);

// Eliminar conductor
router.delete(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [conductores] = await db.execute(
      "SELECT id FROM conductores WHERE id=?",
      [id],
    );
    if (conductores.length === 0) {
      return res.status(404).json({ mensaje: "Conductor no encontrado" });
    }

    // No se puede borrar si tiene viajes cargados
    const [viajes] = await db.execute(
      "SELECT id FROM viajes WHERE conductor_id=? LIMIT 1",
      [id],
    );
    if (viajes.length > 0) {
      return res
        .status(400)
        .json({ mensaje: "No se puede eliminar, el conductor tiene viajes" });
    }

    await db.execute("DELETE FROM conductores WHERE id=?", [id]);
    res.json({ mensaje: "Conductor eliminado" });
  },
);

// Historial de viajes del conductor y total de kilometros
router.get(
  "/:id/viajes",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    const [conductores] = await db.execute(
      "SELECT id FROM conductores WHERE id=?",
      [id],
    );
    if (conductores.length === 0) {
      return res.status(404).json({ mensaje: "Conductor no encontrado" });
    }

    res.json(await obtenerViajes({ conductorId: id }));
  },
);

export default router;

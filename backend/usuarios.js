import express from "express";
import { db } from "./db.js";
import {
  validarAutenticacion,
  validarId,
  verificarValidaciones,
} from "./validaciones.js";

const router = express.Router();

// Datos del usuario logueado
router.get("/perfil", validarAutenticacion, async (req, res) => {
  res.json(req.user);
});

router.get(
  "/:id",
  validarAutenticacion,
  validarId,
  verificarValidaciones,
  async (req, res) => {
    const id = Number(req.params.id);

    // Cada usuario solo puede ver sus propios datos
    if (req.user.id !== id) {
      return res
        .status(403)
        .json({ mensaje: "No tiene permiso para ver este usuario" });
    }

    const [usuarios] = await db.execute(
      "SELECT id, nombre, email FROM usuarios WHERE id=?",
      [id],
    );

    if (usuarios.length === 0) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    res.json(usuarios[0]);
  },
);

export default router;

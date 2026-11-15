import { body, param, query, validationResult } from "express-validator";
import passport from "passport";

// Validacion de autenticacion (verifica el token JWT con passport)
export const validarAutenticacion = passport.authenticate("jwt", {
  session: false,
});

export const validarId = param("id")
  .isInt({ min: 1 })
  .withMessage("El id debe ser un numero mayor a 0");

// Validaciones de usuario
export const validarRegistro = [
  body("nombre")
    .trim()
    .isAlpha("es-ES", { ignore: " " })
    .withMessage("El nombre solo puede tener letras")
    .isLength({ min: 2, max: 50 })
    .withMessage("El nombre debe tener entre 2 y 50 caracteres"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Email no valido")
    .isLength({ max: 100 })
    .normalizeEmail(),
  body("password")
    .isStrongPassword({
      minLength: 8, // Minimo de 8 caracteres
      minLowercase: 1, // Al menos una letra en minusculas
      minUppercase: 0, // Letras mayusculas opcionales
      minNumbers: 1, // Al menos un número
      minSymbols: 0, // Símbolos opcionales
    })
    .withMessage(
      "La contraseña debe tener al menos 8 caracteres, una letra y un numero",
    )
    .isLength({ max: 50 }),
];

export const validarLogin = [
  body("email").trim().isEmail().withMessage("Email no valido").normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .isLength({ max: 50 }),
];

// Validacion de vehiculo
export const validarVehiculo = [
  body("marca")
    .trim()
    .notEmpty()
    .withMessage("La marca es obligatoria")
    .isLength({ max: 50 })
    .withMessage("La marca puede tener hasta 50 caracteres"),
  body("modelo")
    .trim()
    .notEmpty()
    .withMessage("El modelo es obligatorio")
    .isLength({ max: 50 })
    .withMessage("El modelo puede tener hasta 50 caracteres"),
  // Patente vieja (ABC123) o nueva (AB123CD)
  body("patente")
    .trim()
    .toUpperCase()
    .matches(/^([A-Z]{3}\d{3}|[A-Z]{2}\d{3}[A-Z]{2})$/)
    .withMessage("La patente debe tener formato ABC123 o AB123CD"),
  body("anio")
    .isInt({ min: 1950, max: new Date().getFullYear() + 1 })
    .withMessage("Año no valido"),
  body("capacidadCarga")
    .isFloat({ gt: 0 })
    .withMessage("La capacidad de carga debe ser un numero mayor a 0"),
];

// Validacion de conductor
export const validarConductor = [
  body("nombre")
    .trim()
    .isAlpha("es-ES", { ignore: " " })
    .withMessage("El nombre solo puede tener letras")
    .isLength({ min: 1, max: 50 })
    .withMessage("El nombre debe tener entre 1 y 50 caracteres"),
  body("apellido")
    .trim()
    .isAlpha("es-ES", { ignore: " " })
    .withMessage("El apellido solo puede tener letras")
    .isLength({ min: 1, max: 50 })
    .withMessage("El apellido debe tener entre 1 y 50 caracteres"),
  body("dni")
    .trim()
    .matches(/^\d{7,8}$/)
    .withMessage("El DNI debe tener 7 u 8 numeros"),
  body("numeroLicencia")
    .trim()
    .isAlphanumeric()
    .withMessage("El numero de licencia solo puede tener letras y numeros")
    .isLength({ min: 4, max: 20 })
    .withMessage("El numero de licencia debe tener entre 4 y 20 caracteres"),
  body("fechaAltaLicencia")
    .isDate({ format: "YYYY-MM-DD", strictMode: true })
    .withMessage("Fecha de alta no valida"),
  body("fechaVencimientoLicencia")
    .isDate({ format: "YYYY-MM-DD", strictMode: true })
    .withMessage("Fecha de vencimiento no valida")
    .custom((value, { req }) => value > req.body.fechaAltaLicencia)
    .withMessage("El vencimiento debe ser posterior a la fecha de alta"),
];

// Validacion de viaje
export const validarViaje = [
  body("vehiculoId")
    .isInt({ min: 1 })
    .withMessage("Debe seleccionar un vehiculo"),
  body("conductorId")
    .isInt({ min: 1 })
    .withMessage("Debe seleccionar un conductor"),
  body("fechaSalida")
    .isDate({ format: "YYYY-MM-DD", strictMode: true })
    .withMessage("Fecha de salida no valida"),
  body("fechaLlegada")
    .isDate({ format: "YYYY-MM-DD", strictMode: true })
    .withMessage("Fecha de llegada no valida")
    .custom((value, { req }) => value >= req.body.fechaSalida)
    .withMessage("La llegada no puede ser antes de la salida"),
  body("origen")
    .trim()
    .notEmpty()
    .withMessage("El origen es obligatorio")
    .isLength({ max: 100 }),
  body("destino")
    .trim()
    .notEmpty()
    .withMessage("El destino es obligatorio")
    .isLength({ max: 100 }),
  body("kilometros")
    .isFloat({ gt: 0 })
    .withMessage("Los kilometros deben ser mayores a 0"),
  body("observaciones")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 255 })
    .withMessage("Las observaciones pueden tener hasta 255 caracteres"),
];

// Filtros del listado de viajes
export const validarFiltrosViajes = [
  query("vehiculoId").isInt({ min: 1 }).optional(),
  query("conductorId").isInt({ min: 1 }).optional(),
];

// Middleware para verificar validaciones
export const verificarValidaciones = (req, res, next) => {
  const resultadoValidacion = validationResult(req);
  if (!resultadoValidacion.isEmpty()) {
    return res.status(400).json({
      mensaje: "Parámetros no válidos",
      errores: resultadoValidacion.array(),
    });
  }
  next();
};

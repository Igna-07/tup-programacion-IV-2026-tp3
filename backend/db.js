import mysql from "mysql2/promise";

export let db = null;

// Conexión a base de datos
export async function conectarDB() {
  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_DATABASE,
      // Para que las fechas vengan como texto (YYYY-MM-DD) y no se corran por la zona horaria
      dateStrings: true,
    });
    console.log("Conectado a la base de datos");
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}

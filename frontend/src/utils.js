// Pasa una fecha YYYY-MM-DD a DD/MM/YYYY
export function formatearFecha(fecha) {
  if (!fecha) return "";
  return fecha.split("-").reverse().join("/");
}

// Fecha de hoy en formato YYYY-MM-DD
export function hoy() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

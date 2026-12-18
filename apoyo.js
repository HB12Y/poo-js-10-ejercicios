// Funciones comunes a los diez ejercicios.
function texto(valor, campo) {
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error("Falta " + campo);
  }
  return valor.trim();
}

function validarCantidad(cantidad) {
  if (!Number.isSafeInteger(cantidad) || cantidad <= 0) {
    throw new Error("Cantidad inválida");
  }
}

// Al convertir la fecha y volver a escribirla se detectan días como el 30 de febrero.
function numeroDia(fecha) {
  const dia = new Date(fecha + "T00:00:00Z");
  if (isNaN(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha) {
    throw new Error("Fecha inválida");
  }
  return dia.getTime() / 86400000;
}

function probar(caso, resultado, esperado) {
  if (resultado !== esperado) {
    throw new Error(caso + ". Se esperaba " + esperado + " y se obtuvo " + resultado);
  }
  console.log("OK | " + caso + " | " + resultado);
}

function probarError(caso, accion, mensaje) {
  try {
    accion();
  } catch (error) {
    probar(caso, error.message, mensaje);
    return;
  }
  throw new Error(caso + ". Faltó detectar el error");
}

module.exports = { texto, validarCantidad, numeroDia, probar, probarError };

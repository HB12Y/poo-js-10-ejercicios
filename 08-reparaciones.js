const { texto, validarCantidad, probar, probarError } = require("./apoyo");

class Servicio {
  #codigo;
  #tarifa;

  constructor(codigo, descripcion, tarifa) {
    this.#codigo = texto(codigo, "el código");
    this.descripcion = texto(descripcion, "la descripción");
    if (!Number.isSafeInteger(tarifa) || tarifa < 0) throw new Error("Tarifa inválida");
    this.#tarifa = tarifa;
  }

  get codigo() {
    return this.#codigo;
  }

  get tarifa() {
    return this.#tarifa;
  }
}

class Electricidad extends Servicio {
  costo(puntos) {
    validarCantidad(puntos);
    return this.tarifa + puntos * 12000;
  }
}

class Plomeria extends Servicio {
  costo(repuestos) {
    if (!Number.isSafeInteger(repuestos) || repuestos < 0) {
      throw new Error("Repuestos inválidos");
    }
    return this.tarifa + repuestos;
  }
}

class Mantenimiento extends Servicio {
  costo(horas) {
    validarCantidad(horas);
    return this.tarifa * horas;
  }
}

const servicios = [
  new Electricidad("E1", "Instalar tomas", 30000),
  new Plomeria("P1", "Reparar una fuga", 40000),
  new Mantenimiento("M1", "Limpiar equipos", 18000)
];
const ordenes = [];

// El último dato corresponde a puntos, valor de repuestos u horas.
function crearOrden(numero, cliente, codigo, dato) {
  numero = texto(numero, "el número de orden");
  cliente = texto(cliente, "el cliente");
  if (ordenes.some(o => o.numero === numero)) throw new Error("Orden repetida");

  const servicio = servicios.find(s => s.codigo === codigo);
  if (!servicio) throw new Error("Servicio inexistente");
  const total = servicio.costo(dato);
  ordenes.push({ numero, cliente, codigo, dato, total });
  return total;
}

probar("Dos tomas", crearOrden("01", "Ana", "E1", 2), 54000);
probar("Fuga con repuestos", crearOrden("02", "Lina", "P1", 8000), 48000);
probar("Tres horas de limpieza", crearOrden("03", "Juan", "M1", 3), 54000);
probarError("Base de -1", () => new Plomeria("P2", "Filtro", -1), "Tarifa inválida");
probarError("Cliente en blanco", () => crearOrden("04", "  ", "E1", 1), "Falta el cliente");
probarError("Código X9", () => crearOrden("04", "Luz", "X9", 2), "Servicio inexistente");
probarError("Repetir la orden 01", () => crearOrden("01", "Luz", "M1", 1), "Orden repetida");
probarError("Repuestos negativos", () => crearOrden("04", "Leo", "P1", -1), "Repuestos inválidos");
probarError("Cero horas", () => crearOrden("04", "Leo", "M1", 0), "Cantidad inválida");
probar("Órdenes guardadas", ordenes.length, 3);

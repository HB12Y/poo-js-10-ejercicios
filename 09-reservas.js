const { texto, numeroDia, probar, probarError } = require("./apoyo");

class Reserva {
  #codigo;
  #fecha;
  #precio;
  #activa = true;

  constructor(codigo, cliente, fecha, precio) {
    this.#codigo = texto(codigo, "el código");
    this.cliente = texto(cliente, "el cliente");
    numeroDia(fecha);
    this.#fecha = fecha;
    if (!Number.isSafeInteger(precio) || precio <= 0) throw new Error("Precio inválido");
    this.#precio = precio;
  }

  get codigo() {
    return this.#codigo;
  }

  get fecha() {
    return this.#fecha;
  }

  get precio() {
    return this.#precio;
  }

  get activa() {
    return this.#activa;
  }

  cancelar(hoy) {
    if (!this.#activa) throw new Error("Reserva ya cancelada");
    const dias = numeroDia(this.fecha) - numeroDia(hoy);
    if (dias < this.diasDeAviso()) throw new Error("Fuera de plazo");
    this.#activa = false;
  }
}

class Habitacion extends Reserva {
  costo() {
    return this.precio + 15000;
  }

  diasDeAviso() {
    return 2;
  }
}

class Recorrido extends Reserva {
  costo() {
    return this.precio + 5000;
  }

  diasDeAviso() {
    return 1;
  }
}

// Cada reserva ocupa un cupo del servicio en la fecha elegida.
const servicios = [
  { nombre: "Habitación", tipo: Habitacion, cupos: 1 },
  { nombre: "Recorrido", tipo: Recorrido, cupos: 2 }
];
const reservas = [];

function cuposLibres(servicio, fecha) {
  const ocupados = reservas.filter(r =>
    r.activa && r.fecha === fecha && r instanceof servicio.tipo
  );
  return servicio.cupos - ocupados.length;
}

function disponibles(fecha, hoy) {
  if (numeroDia(fecha) < numeroDia(hoy)) throw new Error("Fecha pasada");
  return servicios.filter(s => cuposLibres(s, fecha) > 0);
}

function reservar(reserva, hoy) {
  if (!reserva.activa) throw new Error("Reserva ya cancelada");
  if (reservas.some(r => r.codigo === reserva.codigo)) throw new Error("Reserva duplicada");
  const opciones = disponibles(reserva.fecha, hoy);
  if (!opciones.some(s => reserva instanceof s.tipo)) throw new Error("Cupos agotados");
  reservas.push(reserva);
  return reserva.costo();
}

function cancelar(codigo, hoy) {
  const reserva = reservas.find(r => r.codigo === codigo);
  if (!reserva) throw new Error("Reserva inexistente");
  reserva.cancelar(hoy);
}

// Una fecha de referencia fija permite repetir la prueba cualquier día.
const hoy = "2027-06-10";
const fecha = "2027-06-12";
const hotel = new Habitacion("H1", "Juan", fecha, 100000);
const paseo = new Recorrido("R1", "Eva", fecha, 40000);

probar("Habitación con aseo", reservar(hotel, hoy), 115000);
probar("Recorrido con guía", reservar(paseo, hoy), 45000);
probarError("Fecha anterior", () => reservar(new Recorrido("R2", "Sol", "2027-06-09", 5000), hoy), "Fecha pasada");
probarError("Repetir R1", () => reservar(paseo, hoy), "Reserva duplicada");
probarError("Cancelar X9", () => cancelar("X9", hoy), "Reserva inexistente");
probarError("Segunda habitación", () => reservar(new Habitacion("H2", "Ana", fecha, 90000), hoy), "Cupos agotados");
probarError("Precio cero", () => new Recorrido("R3", "Ana", fecha, 0), "Precio inválido");
probarError("Precio negativo", () => new Habitacion("H3", "Luz", fecha, -1), "Precio inválido");
probar("Opción con cupo", disponibles(fecha, hoy)[0].nombre, "Recorrido");
const manana = "2027-06-11";
probarError("Cancelar H1 un día antes", () => cancelar("H1", manana), "Fuera de plazo");
cancelar("R1", manana);
probar("Cupos tras cancelar R1", cuposLibres(servicios[1], fecha), 2);

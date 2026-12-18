const { texto, probar, probarError } = require("./apoyo");

class Mascota {
  #id;
  #edad;
  #adoptada = false;

  constructor(id, nombre, edad) {
    this.#id = texto(id, "el identificador");
    this.nombre = texto(nombre, "el nombre");
    if (!Number.isInteger(edad) || edad < 0) throw new Error("Edad inválida");
    this.#edad = edad;
  }

  get id() {
    return this.#id;
  }

  get edad() {
    return this.#edad;
  }

  get adoptada() {
    return this.#adoptada;
  }

  adoptar() {
    if (this.#adoptada) throw new Error("Mascota ya adoptada");
    this.#adoptada = true;
  }
}

class Perro extends Mascota {
  cuidados() {
    return "Paseos y juegos al aire libre";
  }
}

class Gato extends Mascota {
  cuidados() {
    return "Arenero limpio y rascador";
  }
}

const mascotas = [];
const solicitudes = [];

function registrar(mascota) {
  if (mascotas.some(m => m.id === mascota.id)) throw new Error("ID repetido");
  mascotas.push(mascota);
}

function solicitar(id, persona) {
  persona = texto(persona, "el solicitante");
  const mascota = mascotas.find(m => m.id === id);
  if (!mascota) throw new Error("Mascota inexistente");
  if (mascota.adoptada) throw new Error("Mascota ya adoptada");
  const solicitud = { mascota, persona, estado: "Pendiente" };
  solicitudes.push(solicitud);
  return solicitud;
}

function aprobar(solicitud) {
  if (!solicitudes.includes(solicitud)) throw new Error("Solicitud inexistente");
  solicitud.mascota.adoptar();
  solicitud.estado = "Aprobada";
  for (const otra of solicitudes) {
    if (otra.mascota === solicitud.mascota && otra.estado === "Pendiente") {
      otra.estado = "Cerrada";
    }
  }
}

registrar(new Perro("P1", "Roco", 3));
registrar(new Gato("G1", "Mora", 0));
for (const mascota of mascotas) {
  console.log(mascota.nombre, mascota.cuidados());
}

probar("Edad de Mora", mascotas[1].edad, 0);
probarError("Edad de -1", () => new Gato("G2", "Nube", -1), "Edad inválida");
probarError("ID P1 para otro animal", () => registrar(new Gato("P1", "Sol", 2)), "ID repetido");
probarError("Solicitar X9", () => solicitar("X9", "Ana"), "Mascota inexistente");
const primera = solicitar("P1", "Laura");
const segunda = solicitar("P1", "Juan");
probar("Antes de la decisión", primera.estado, "Pendiente");
aprobar(primera);
probar("Adopción de Roco", primera.estado, "Aprobada");
probar("Otra solicitud para Roco", segunda.estado, "Cerrada");
probarError("Aprobar por segunda vez", () => aprobar(segunda), "Mascota ya adoptada");
probarError("Volver a solicitar P1", () => solicitar("P1", "Luz"), "Mascota ya adoptada");
probar("Solicitudes guardadas", solicitudes.length, 2);

const { texto, probar, probarError } = require("./apoyo");

class Vehiculo {
  #id;
  #capacidad;
  #estado = "Libre";

  constructor(id, capacidad) {
    this.#id = texto(id, "el identificador");
    if (!Number.isInteger(capacidad) || capacidad < 1) {
      throw new Error("Capacidad inválida");
    }
    this.#capacidad = capacidad;
  }

  get id() {
    return this.#id;
  }

  get estado() {
    return this.#estado;
  }

  costoViaje(km) {
    if (!Number.isFinite(km) || km <= 0) throw new Error("Costo inválido");
    const costo = km * this.tarifaKm();
    if (!Number.isFinite(costo)) throw new Error("Costo inválido");
    return costo;
  }

  iniciar(personas, km) {
    if (this.#estado === "Ocupado") throw new Error("Vehículo ocupado");
    if (!Number.isInteger(personas) || personas < 1 || personas > this.#capacidad) {
      throw new Error("Pasajeros fuera de rango");
    }
    const costo = this.costoViaje(km);
    this.#estado = "Ocupado";
    return costo;
  }

  terminar() {
    this.#estado = "Libre";
  }
}

class Automovil extends Vehiculo {
  tarifaKm() {
    return 2000;
  }
}

class Motocicleta extends Vehiculo {
  tarifaKm() {
    return 1200;
  }
}

class Bicicleta extends Vehiculo {
  tarifaKm() {
    return 500;
  }
}

const vehiculos = [];
const viajes = [];

function registrar(vehiculo) {
  if (vehiculos.some(v => v.id === vehiculo.id)) throw new Error("ID repetido");
  vehiculos.push(vehiculo);
}

function viajar(id, personas, km) {
  const vehiculo = vehiculos.find(v => v.id === id);
  if (!vehiculo) throw new Error("Vehículo inexistente");
  const costo = vehiculo.iniciar(personas, km);
  viajes.push({ id, personas, km, costo });
  return costo;
}

const carro = new Automovil("A1", 4);
registrar(carro);
registrar(new Motocicleta("M1", 2));
registrar(new Bicicleta("B1", 1));

probar("Carro lleno, 5 km", viajar("A1", 4, 5), 10000);
probarError("Segundo viaje en A1", () => viajar("A1", 1, 2), "Vehículo ocupado");
carro.terminar();
probar("Finalizar el viaje", carro.estado, "Libre");
probarError("Capacidad cero", () => new Automovil("A2", 0), "Capacidad inválida");
probarError("Repetir A1", () => registrar(new Bicicleta("A1", 1)), "ID repetido");
probarError("Tres personas en M1", () => viajar("M1", 3, 5), "Pasajeros fuera de rango");
probarError("Recorrido de -2 km", () => viajar("B1", 1, -2), "Costo inválido");
probar("Moto, 5 km", viajar("M1", 1, 5), 6000);
probar("Bicicleta, 5 km", viajar("B1", 1, 5), 2500);
probar("Contar viajes válidos", viajes.length, 3);

const { texto, probar, probarError } = require("./apoyo");

class Empleado {
  #id;
  #valor;

  constructor(id, nombre, valor) {
    this.#id = texto(id, "la identificación");
    this.nombre = texto(nombre, "el nombre");
    if (!Number.isSafeInteger(valor) || valor < 0) {
      throw new Error("Remuneración inválida");
    }
    this.#valor = valor;
  }

  get id() {
    return this.#id;
  }

  get valor() {
    return this.#valor;
  }
}

class Planta extends Empleado {
  calcularPago() {
    return this.valor;
  }
}

class Contratista extends Empleado {
  #horas;

  constructor(id, nombre, tarifa, horas) {
    super(id, nombre, tarifa);
    if (!Number.isInteger(horas) || horas < 0) throw new Error("Horas inválidas");
    this.#horas = horas;
  }

  calcularPago() {
    return this.valor * this.#horas;
  }
}

const empleados = [];

function registrar(empleado) {
  if (empleados.some(e => e.id === empleado.id)) {
    throw new Error("Identificación repetida");
  }
  empleados.push(empleado);
}

function listarPagos() {
  let total = 0;
  for (const empleado of empleados) {
    const pago = empleado.calcularPago();
    console.log(empleado.id, empleado.nombre, "$" + pago);
    total += pago;
  }
  return total;
}

const ana = new Planta("P1", "Ana", 2000000);
const leo = new Contratista("C1", "Leo", 25000, 12);
const eva = new Contratista("C2", "Eva", 25000, 0);
registrar(ana);
registrar(leo);
registrar(eva);

probar("Salario fijo de Ana", ana.calcularPago(), 2000000);
probar("12 horas de Leo", leo.calcularPago(), 300000);
probar("Eva sin horas", eva.calcularPago(), 0);
probarError("Sueldo negativo", () => new Planta("P2", "Juan", -1), "Remuneración inválida");
probarError("Tarifa negativa", () => new Contratista("C3", "Luis", -1, 4), "Remuneración inválida");
probarError("Sin horas registradas", () => new Contratista("C3", "Luis", 5000), "Horas inválidas");
probarError("Nombre en blanco", () => new Planta("P2", " ", 100), "Falta el nombre");
probarError("Sin identificación", () => new Planta("", "Luz", 500), "Falta la identificación");
probarError("Repetir P1", () => registrar(new Planta("P1", "Caro", 500)), "Identificación repetida");
probar("Total del listado", listarPagos(), 2300000);

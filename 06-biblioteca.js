const { texto, probar, probarError } = require("./apoyo");

class Recurso {
  #codigo;
  #disponible = true;

  constructor(codigo, titulo) {
    this.#codigo = texto(codigo, "el código");
    this.titulo = texto(titulo, "el título");
  }

  get codigo() {
    return this.#codigo;
  }

  get disponible() {
    return this.#disponible;
  }

  prestar() {
    if (!this.#disponible) throw new Error("Recurso no disponible");
    this.#disponible = false;
  }

  devolver() {
    if (this.#disponible) throw new Error("Sin préstamo activo");
    this.#disponible = true;
  }
}

class LibroImpreso extends Recurso {
  plazo() {
    return 15;
  }
}

class RecursoDigital extends Recurso {
  plazo() {
    return 7;
  }
}

const recursos = [];
const prestamos = [];

function registrar(recurso) {
  if (recursos.some(r => r.codigo === recurso.codigo)) {
    throw new Error("Código duplicado");
  }
  recursos.push(recurso);
}

function buscar(codigo) {
  const recurso = recursos.find(r => r.codigo === codigo);
  if (!recurso) throw new Error("Recurso inexistente");
  return recurso;
}

function prestar(codigo, lector) {
  const recurso = buscar(codigo);
  lector = texto(lector, "el lector");
  recurso.prestar();
  const dias = recurso.plazo();
  prestamos.push({ codigo, lector, dias, activo: true });
  return dias;
}

function devolver(codigo) {
  const recurso = buscar(codigo);
  const prestamo = prestamos.find(p => p.codigo === codigo && p.activo);
  if (!prestamo) throw new Error("Sin préstamo activo");
  recurso.devolver();
  prestamo.activo = false;
}

registrar(new LibroImpreso("L1", "La vorágine"));
registrar(new RecursoDigital("D1", "Atlas digital"));

probar("Plazo del impreso", prestar("L1", "Luz"), 15);
probar("Plazo del digital", prestar("D1", "David"), 7);
probarError("Prestar L1 otra vez", () => prestar("L1", "Ana"), "Recurso no disponible");
devolver("L1");
probar("Consultar después de devolver", buscar("L1").disponible, true);
probarError("Segunda devolución", () => devolver("L1"), "Sin préstamo activo");
probarError("Repetir el código L1", () => registrar(new RecursoDigital("L1", "Arte")), "Código duplicado");
probarError("Buscar X9", () => buscar("X9"), "Recurso inexistente");
probar("Nuevo préstamo de L1", prestar("L1", "Ana"), 15);
probar("Historial completo", prestamos.length, 3);
probar("Préstamos vigentes", prestamos.filter(p => p.activo).length, 2);

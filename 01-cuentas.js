const { texto, probar, probarError } = require("./apoyo");

class Cuenta {
  #numero;
  #saldo;

  constructor(numero, titular, saldo) {
    this.#numero = texto(numero, "el número");
    this.titular = texto(titular, "el titular");
    if (!Number.isSafeInteger(saldo) || saldo < 0) {
      throw new Error("Saldo inicial inválido");
    }
    this.#saldo = saldo;
  }

  get numero() {
    return this.#numero;
  }

  get saldo() {
    return this.#saldo;
  }

  consignar(valor) {
    if (!Number.isSafeInteger(valor) || valor <= 0) {
      throw new Error("Consignación inválida");
    }
    if (!Number.isSafeInteger(this.#saldo + valor)) throw new Error("Saldo fuera de rango");
    this.#saldo += valor;
  }

  retirar(valor) {
    if (!Number.isSafeInteger(valor) || valor <= 0) {
      throw new Error("Retiro inválido");
    }
    if (valor > this.#saldo) throw new Error("Saldo insuficiente");
    if (this.#saldo - valor < this.saldoMinimo()) {
      throw new Error("Debe conservar $10000");
    }
    this.#saldo -= valor;
  }
}

class Ahorros extends Cuenta {
  saldoMinimo() {
    return 10000;
  }
}

class Corriente extends Cuenta {
  saldoMinimo() {
    return 0;
  }
}

const cuentas = [];

function registrar(cuenta) {
  if (cuentas.some(c => c.numero === cuenta.numero)) {
    throw new Error("Cuenta repetida");
  }
  cuentas.push(cuenta);
}

function consultar(numero) {
  const cuenta = cuentas.find(c => c.numero === numero);
  if (!cuenta) throw new Error("Cuenta inexistente");
  return cuenta.saldo;
}

const ahorros = new Ahorros("01", "Ana", 50000);
const corriente = new Corriente("02", "Luis", 50000);
registrar(ahorros);
registrar(corriente);

ahorros.consignar(20000);
probar("Consignar 20000", consultar("01"), 70000);
ahorros.retirar(60000);
probar("Retirar hasta el mínimo", consultar("01"), 10000);
corriente.retirar(50000);
probar("Retirar todo en corriente", consultar("02"), 0);
probarError("Consignar cero", () => ahorros.consignar(0), "Consignación inválida");
probarError("Consignar -500", () => ahorros.consignar(-500), "Consignación inválida");
probarError("Retirar 10001", () => ahorros.retirar(10001), "Saldo insuficiente");
probarError("Retirar un peso más", () => ahorros.retirar(1), "Debe conservar $10000");
probarError("Repetir el número 01", () => registrar(new Corriente("01", "Eva", 0)), "Cuenta repetida");
probarError("Consultar la cuenta 99", () => consultar("99"), "Cuenta inexistente");

probar("Saldo tras los rechazos", consultar("01"), 10000);

for (const cuenta of cuentas) {
  console.log(cuenta.numero, cuenta.titular, "$" + cuenta.saldo);
}

const { texto, validarCantidad, probar, probarError } = require("./apoyo");

class Producto {
  #id;
  #precio;

  constructor(id, nombre, precio) {
    this.#id = texto(id, "el identificador");
    this.nombre = texto(nombre, "el nombre");
    if (!Number.isSafeInteger(precio) || precio < 0) {
      throw new Error("Precio inválido");
    }
    this.#precio = precio;
  }

  get id() {
    return this.#id;
  }

  get precio() {
    return this.#precio;
  }
}

class Fisico extends Producto {
  costoFinal(cantidad) {
    validarCantidad(cantidad);
    // Un solo envío por referencia, aunque se pidan varias unidades.
    return this.precio * cantidad + 5000;
  }
}

class Digital extends Producto {
  costoFinal(cantidad) {
    validarCantidad(cantidad);
    return this.precio * cantidad;
  }
}

const productos = [];
const carrito = [];

function registrar(producto) {
  if (productos.some(p => p.id === producto.id)) {
    throw new Error("Producto duplicado");
  }
  productos.push(producto);
}

function agregar(id, cantidad) {
  validarCantidad(cantidad);
  const producto = productos.find(p => p.id === id);
  if (!producto) throw new Error("Producto inexistente");

  const linea = carrito.find(item => item.producto.id === id);
  if (linea) {
    linea.cantidad += cantidad;
  } else {
    carrito.push({ producto, cantidad });
  }
}

function quitar(id) {
  const posicion = carrito.findIndex(item => item.producto.id === id);
  if (posicion === -1) throw new Error("No está en el carrito");
  carrito.splice(posicion, 1);
}

function total() {
  let suma = 0;
  for (const item of carrito) {
    suma += item.producto.costoFinal(item.cantidad);
  }
  return suma;
}

registrar(new Fisico("C1", "Cuaderno", 8000));
registrar(new Digital("D1", "Guía en PDF", 4000));
agregar("C1", 1);
agregar("C1", 1);
probar("Agregar dos cuadernos", carrito.length, 1);
probar("Pagar un solo envío", total(), 21000);
agregar("D1", 1);
probar("Incluir la guía", total(), 25000);
probarError("Precio de -100", () => new Fisico("C2", "Lápiz", -100), "Precio inválido");
probarError("Pedir cero guías", () => agregar("D1", 0), "Cantidad inválida");
probarError("Registrar C1 otra vez", () => registrar(new Digital("C1", "Libro", 500)), "Producto duplicado");
probarError("Quitar un código ausente", () => quitar("X"), "No está en el carrito");
probar("Total tras los rechazos", total(), 25000);
quitar("C1");
probar("Quitar los cuadernos", total(), 4000);
quitar("D1");
probar("Vaciar el carrito", total(), 0);

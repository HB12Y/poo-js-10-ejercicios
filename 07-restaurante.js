const { texto, validarCantidad, probar, probarError } = require("./apoyo");

class ProductoMenu {
  #precio;
  #disponible = true;

  constructor(nombre, precio) {
    this.nombre = texto(nombre, "el producto");
    if (!Number.isSafeInteger(precio) || precio < 0) throw new Error("Precio inválido");
    this.#precio = precio;
  }

  get precio() {
    return this.#precio;
  }

  get disponible() {
    return this.#disponible;
  }

  agotar() {
    this.#disponible = false;
  }
}

class Plato extends ProductoMenu {
  precioFinal(conQueso) {
    return conQueso ? this.precio + 2000 : this.precio;
  }
}

class Bebida extends ProductoMenu {
  precioFinal(grande) {
    return grande ? this.precio + 1000 : this.precio;
  }
}

const pizza = new Plato("Pizza", 12000);
const jugo = new Bebida("Jugo", 4000);
const menu = [pizza, jugo, new Plato("Sopa", 6000)];
const pedidos = [];

function pedir(mesa, nombre, cantidad, adicional = false) {
  validarCantidad(cantidad);
  const producto = menu.find(p => p.nombre === nombre);
  if (!producto) throw new Error("Fuera del menú");
  if (!producto.disponible) throw new Error("Producto agotado");
  const subtotal = producto.precioFinal(adicional) * cantidad;
  pedidos.push({ mesa, nombre, cantidad, subtotal });
  return subtotal;
}

function cuenta(mesa) {
  const consumos = pedidos.filter(p => p.mesa === mesa);
  if (consumos.length === 0) throw new Error("Pedido vacío");
  let total = 0;
  for (const consumo of consumos) {
    total += consumo.subtotal;
  }
  return total;
}

probar("Dos pizzas con queso", pedir(3, "Pizza", 2, true), 28000);
probar("Un jugo grande", pedir(3, "Jugo", 1, true), 5000);
probar("Jugo normal en otra mesa", pedir(4, "Jugo", 1), 4000);
jugo.agotar();
probarError("Bebida con precio negativo", () => new Bebida("Agua", -1), "Precio inválido");
probarError("Pedir más jugo", () => pedir(3, "Jugo", 1), "Producto agotado");
probarError("Pedir cero sopas", () => pedir(3, "Sopa", 0), "Cantidad inválida");
probarError("Pedir media pizza", () => pedir(3, "Pizza", 0.5), "Cantidad inválida");
probarError("Cobrar la mesa 8", () => cuenta(8), "Pedido vacío");
probarError("Pedir sushi", () => pedir(3, "Sushi", 2), "Fuera del menú");
probar("Cobrar solo la mesa 3", cuenta(3), 33000);

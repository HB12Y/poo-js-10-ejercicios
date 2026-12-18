const archivos = [
  "01-cuentas", "02-carrito", "03-transporte", "04-citas", "05-nomina",
  "06-biblioteca", "07-restaurante", "08-reparaciones", "09-reservas", "10-mascotas"
];

for (const archivo of archivos) {
  console.log("\n" + archivo);
  require("./" + archivo);
}

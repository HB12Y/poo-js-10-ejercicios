const { texto, numeroDia, probar, probarError } = require("./apoyo");

class Profesional {
  #id;
  #disponible = true;

  constructor(id, nombre) {
    this.#id = texto(id, "la identificación");
    this.nombre = texto(nombre, "el nombre");
  }

  get id() {
    return this.#id;
  }

  get disponible() {
    return this.#disponible;
  }

  cambiarDisponibilidad(estado) {
    if (typeof estado !== "boolean") throw new Error("Estado inválido");
    this.#disponible = estado;
  }
}

class MedicoGeneral extends Profesional {
  duracion() {
    return 20;
  }
}

class Especialista extends Profesional {
  duracion() {
    return 40;
  }
}

const profesionales = [];
const citas = [];

function registrar(profesional) {
  if (profesionales.some(p => p.id === profesional.id)) {
    throw new Error("Profesional repetido");
  }
  profesionales.push(profesional);
}

function agendar(id, paciente, fecha, hora) {
  const medico = profesionales.find(p => p.id === id);
  if (!medico) throw new Error("Profesional inexistente");
  if (!medico.disponible) throw new Error("Profesional no disponible");
  paciente = texto(paciente, "el paciente");
  numeroDia(fecha);
  if (typeof hora !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new Error("Hora inválida");

  const [horas, minutos] = hora.split(":").map(Number);
  const inicio = horas * 60 + minutos;
  const fin = inicio + medico.duracion();
  if (fin > 1440) throw new Error("La cita termina al día siguiente");

  for (const cita of citas) {
    if (cita.fecha !== fecha) continue;
    const mismoMedico = cita.id === id;
    const mismoPaciente = cita.paciente === paciente;
    if (mismoMedico && mismoPaciente && inicio === cita.inicio) {
      throw new Error("Cita repetida");
    }
    // Si una cita termina justo cuando empieza la otra, ambas caben.
    if ((mismoMedico || mismoPaciente) && inicio < cita.fin && fin > cita.inicio) {
      throw new Error("Horario ocupado");
    }
  }
  citas.push({ id, paciente, fecha, hora, inicio, fin });
  return medico.duracion();
}

const general = new MedicoGeneral("G1", "María");
const especialista = new Especialista("E1", "Luis");
registrar(general);
registrar(especialista);

const dia = "2027-03-08";
probar("Consulta general a las 09:00", agendar("G1", "Ana", dia, "09:00"), 20);
probar("Especialista a las 09:00", agendar("E1", "Leo", dia, "09:00"), 40);
probarError("Mismo registro", () => agendar("G1", "Ana", dia, "09:00"), "Cita repetida");
probarError("Cruce a las 09:30", () => agendar("E1", "Luz", dia, "09:30"), "Horario ocupado");
probar("Turno contiguo", agendar("E1", "Luz", dia, "09:40"), 40);
probarError("30 de febrero", () => agendar("G1", "Ana", "2027-02-30", "10:00"), "Fecha inválida");
probarError("Hora 25:00", () => agendar("G1", "Ana", dia, "25:00"), "Hora inválida");
probarError("Buscar G9", () => agendar("G9", "Ana", dia, "10:00"), "Profesional inexistente");
probarError("Volver a registrar G1", () => registrar(general), "Profesional repetido");
general.cambiarDisponibilidad(false);
probarError("G1 fuera de turno", () => agendar("G1", "Eva", dia, "11:00"), "Profesional no disponible");

import * as readline from "readline";

type TipoHabitacion = "ECONOMICA" | "ESTANDAR" | "SUITE";

interface Reserva {
  id: number;
  cliente: string;
  tipoHabitacion: TipoHabitacion;
  noches: number;
  tarifaPorNoche: number;
  descuento: number;
  subtotal: number;
  total: number;
  fecha: string;
}

const tarifas: Record<TipoHabitacion, number> = {
  ECONOMICA: 80,
  ESTANDAR: 150,
  SUITE: 300,
};

let contadorReservas = 1;

const reservas: Reserva[] = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function obtenerDescuento(noches: number): number {
  if (noches >= 11) return 0.15;
  if (noches >= 6) return 0.1;
  if (noches >= 3) return 0.05;
  return 0;
}

function esTipoHabitacionValido(tipo: string): tipo is TipoHabitacion {
  return tipo === "ECONOMICA" || tipo === "ESTANDAR" || tipo === "SUITE";
}

function crearReserva(cliente: string, tipo: string, noches: number): void {
  if (!esTipoHabitacionValido(tipo)) {
    console.log("\nTipo de habitación inválido.\n");
    return;
  }

  if (noches <= 0) {
    console.log("\nLa cantidad de noches debe ser mayor que 0.\n");
    return;
  }

  const tarifa = tarifas[tipo];
  const descuento = obtenerDescuento(noches);
  const subtotal = tarifa * noches;
  const total = subtotal * (1 - descuento);

  const reserva: Reserva = {
    id: contadorReservas,
    cliente: cliente.trim() === "" ? "Cliente" : cliente.trim(),
    tipoHabitacion: tipo,
    noches,
    tarifaPorNoche: tarifa,
    descuento,
    subtotal,
    total,
    fecha: new Date().toLocaleString(),
  };

  reservas.push(reserva);
  contadorReservas++;

  console.log("\nReserva creada correctamente.");
  console.log(`ID: ${reserva.id}`);
  console.log(`Cliente: ${reserva.cliente}`);
  console.log(`Habitación: ${reserva.tipoHabitacion}`);
  console.log(`Noches: ${reserva.noches}`);
  console.log(`Subtotal: $${reserva.subtotal.toFixed(2)}`);
  console.log(`Descuento: ${(reserva.descuento * 100).toFixed(0)}%`);
  console.log(`Total a pagar: $${reserva.total.toFixed(2)}\n`);
}

function mostrarReservas(): void {
  if (reservas.length === 0) {
    console.log("\nNo hay reservas registradas.\n");
    return;
  }

  console.log("\nLISTA DE RESERVAS");
  console.log("--------------------------------------------------");

  const listaFormateada = reservas.map((r) => {
    return `ID: ${r.id} | Cliente: ${r.cliente} | Habitación: ${r.tipoHabitacion} | Noches: ${r.noches} | Total: $${r.total.toFixed(
      2
    )} | Fecha: ${r.fecha}`;
  });

  listaFormateada.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------\n");
}

function generarReporte(): void {
  if (reservas.length === 0) {
    console.log("\nNo hay reservas para generar reporte.\n");
    return;
  }

  const ingresosPorTipo: Record<TipoHabitacion, number> = {
    ECONOMICA: 0,
    ESTANDAR: 0,
    SUITE: 0,
  };

  const ocupacionPorTipo: Record<TipoHabitacion, number> = {
    ECONOMICA: 0,
    ESTANDAR: 0,
    SUITE: 0,
  };

  let descuentosTotales = 0;
  let ingresosTotales = 0;

  reservas.forEach((r) => {
    ingresosPorTipo[r.tipoHabitacion] += r.total;
    ocupacionPorTipo[r.tipoHabitacion] += 1;
    descuentosTotales += r.subtotal - r.total;
    ingresosTotales += r.total;
  });

  console.log("\nREPORTE GENERAL DEL HOTEL");
  console.log("--------------------------------------------------");

  const reportePorTipo = (Object.keys(ingresosPorTipo) as TipoHabitacion[]).map(
    (tipo) => {
      return `Tipo: ${tipo} | Reservas: ${
        ocupacionPorTipo[tipo]
      } | Ingresos: $${ingresosPorTipo[tipo].toFixed(2)}`;
    }
  );

  reportePorTipo.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------");
  console.log(`Ingresos totales: $${ingresosTotales.toFixed(2)}`);
  console.log(`Descuentos totales aplicados: $${descuentosTotales.toFixed(2)}\n`);
}

function mostrarMenu(): void {
  console.log("========= SISTEMA DE RESERVAS HOTEL =========");
  console.log("1. Crear reserva");
  console.log("2. Ver reservas");
  console.log("3. Generar reporte");
  console.log("4. Salir");
  console.log("============================================");
}

function iniciarSistema(): void {
  mostrarMenu();

  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion) {
      case "1":
        rl.question("Nombre del cliente: ", (cliente) => {
          rl.question(
            "Tipo de habitación (ECONOMICA, ESTANDAR, SUITE): ",
            (tipo) => {
              rl.question("Cantidad de noches: ", (nochesTexto) => {
                const noches = Number(nochesTexto);
                crearReserva(cliente, tipo.toUpperCase(), noches);
                iniciarSistema();
              });
            }
          );
        });
        break;

      case "2":
        mostrarReservas();
        iniciarSistema();
        break;

      case "3":
        generarReporte();
        iniciarSistema();
        break;

      case "4":
        console.log("\nSistema finalizado.\n");
        rl.close();
        break;

      default:
        console.log("\nOpción inválida.\n");
        iniciarSistema();
        break;
    }
  });
}

iniciarSistema();
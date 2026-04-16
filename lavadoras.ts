import * as readline from "readline";

type EstadoLavadora = "DISPONIBLE" | "OCUPADA";

interface Lavadora {
  id: number;
  estado: EstadoLavadora;
}

interface Alquiler {
  id: number;
  cliente: string;
  lavadoraId: number;
  horas: number;
  precioBase: number;
  descuento: number;
  total: number;
  fechaInicio: string;
  fechaFin: string | null;
  estado: "ACTIVO" | "FINALIZADO";
}

const PRECIO_POR_HORA = 2;

let contadorAlquileres = 1;

const lavadoras: Lavadora[] = [
  { id: 1, estado: "DISPONIBLE" },
  { id: 2, estado: "DISPONIBLE" },
  { id: 3, estado: "DISPONIBLE" },
  { id: 4, estado: "DISPONIBLE" },
  { id: 5, estado: "DISPONIBLE" },
];

const alquileres: Alquiler[] = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function obtenerDescuento(horas: number): number {
  if (horas >= 9) return 0.3;
  if (horas >= 5) return 0.2;
  if (horas >= 3) return 0.1;
  return 0;
}

function buscarLavadoraDisponible(): Lavadora | undefined {
  return lavadoras.find((l) => l.estado === "DISPONIBLE");
}

function alquilarLavadora(cliente: string, horas: number): void {
  if (horas <= 0) {
    console.log("\nLa cantidad de horas debe ser mayor que 0.\n");
    return;
  }

  const lavadora = buscarLavadoraDisponible();

  if (!lavadora) {
    console.log("\nNo hay lavadoras disponibles en este momento.\n");
    return;
  }

  const descuento = obtenerDescuento(horas);
  const precioBase = PRECIO_POR_HORA * horas;
  const total = precioBase * (1 - descuento);

  lavadora.estado = "OCUPADA";

  const nuevoAlquiler: Alquiler = {
    id: contadorAlquileres,
    cliente: cliente.trim() === "" ? "Cliente" : cliente.trim(),
    lavadoraId: lavadora.id,
    horas,
    precioBase,
    descuento,
    total,
    fechaInicio: new Date().toLocaleString(),
    fechaFin: null,
    estado: "ACTIVO",
  };

  alquileres.push(nuevoAlquiler);
  contadorAlquileres++;

  console.log("\nAlquiler realizado correctamente.");
  console.log(`Alquiler ID: ${nuevoAlquiler.id}`);
  console.log(`Cliente: ${nuevoAlquiler.cliente}`);
  console.log(`Lavadora asignada: ${nuevoAlquiler.lavadoraId}`);
  console.log(`Horas: ${nuevoAlquiler.horas}`);
  console.log(`Descuento: ${(nuevoAlquiler.descuento * 100).toFixed(0)}%`);
  console.log(`Total a pagar: $${nuevoAlquiler.total.toFixed(2)}\n`);
}

function devolverLavadora(alquilerId: number): void {
  const alquiler = alquileres.find((a) => a.id === alquilerId);

  if (!alquiler) {
    console.log("\nNo existe un alquiler con ese ID.\n");
    return;
  }

  if (alquiler.estado === "FINALIZADO") {
    console.log("\nEse alquiler ya fue finalizado.\n");
    return;
  }

  const lavadora = lavadoras.find((l) => l.id === alquiler.lavadoraId);

  if (!lavadora) {
    console.log("\nError interno: lavadora no encontrada.\n");
    return;
  }

  lavadora.estado = "DISPONIBLE";
  alquiler.estado = "FINALIZADO";
  alquiler.fechaFin = new Date().toLocaleString();

  console.log("\nLavadora devuelta correctamente.");
  console.log(`Alquiler ID: ${alquiler.id}`);
  console.log(`Lavadora ID: ${lavadora.id}\n`);
}

function mostrarLavadorasDisponibles(): void {
  const disponibles = lavadoras.filter((l) => l.estado === "DISPONIBLE");

  console.log("\nLAVADORAS DISPONIBLES");
  console.log("--------------------------");

  if (disponibles.length === 0) {
    console.log("No hay lavadoras disponibles.\n");
    return;
  }

  disponibles.forEach((l) => {
    console.log(`Lavadora ID: ${l.id}`);
  });

  console.log("");
}

function mostrarAlquileres(): void {
  if (alquileres.length === 0) {
    console.log("\nNo hay alquileres registrados.\n");
    return;
  }

  console.log("\nLISTA DE ALQUILERES");
  console.log("--------------------------------------------------");

  const listaFormateada = alquileres.map((a) => {
    return `ID: ${a.id} | Cliente: ${a.cliente} | Lavadora: ${a.lavadoraId} | Horas: ${a.horas} | Total: $${a.total.toFixed(
      2
    )} | Estado: ${a.estado} | Inicio: ${a.fechaInicio}`;
  });

  listaFormateada.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------\n");
}

function generarReporte(): void {
  const totalRecaudado = alquileres.reduce((acum, a) => acum + a.total, 0);

  const disponibles = lavadoras.filter((l) => l.estado === "DISPONIBLE").length;
  const ocupadas = lavadoras.filter((l) => l.estado === "OCUPADA").length;

  console.log("\nREPORTE GENERAL");
  console.log("--------------------------------------------------");
  console.log(`Total de alquileres registrados: ${alquileres.length}`);
  console.log(`Dinero recaudado: $${totalRecaudado.toFixed(2)}`);
  console.log(`Lavadoras disponibles: ${disponibles}`);
  console.log(`Lavadoras ocupadas: ${ocupadas}`);
  console.log("--------------------------------------------------\n");
}

function mostrarMenu(): void {
  console.log("========= SISTEMA DE ALQUILER DE LAVADORAS =========");
  console.log("1. Alquilar lavadora");
  console.log("2. Devolver lavadora");
  console.log("3. Ver alquileres");
  console.log("4. Ver lavadoras disponibles");
  console.log("5. Generar reporte");
  console.log("6. Salir");
  console.log("===================================================");
}

function iniciarSistema(): void {
  mostrarMenu();

  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion) {
      case "1":
        rl.question("Nombre del cliente: ", (cliente) => {
          rl.question("Cantidad de horas: ", (horasTexto) => {
            const horas = Number(horasTexto);
            alquilarLavadora(cliente, horas);
            iniciarSistema();
          });
        });
        break;

      case "2":
        rl.question("Ingrese el ID del alquiler: ", (idTexto) => {
          const id = Number(idTexto);
          devolverLavadora(id);
          iniciarSistema();
        });
        break;

      case "3":
        mostrarAlquileres();
        iniciarSistema();
        break;

      case "4":
        mostrarLavadorasDisponibles();
        iniciarSistema();
        break;

      case "5":
        generarReporte();
        iniciarSistema();
        break;

      case "6":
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
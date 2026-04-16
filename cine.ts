import * as readline from "readline";

type TipoBoleta = "ADULTO" | "ESTUDIANTE" | "NINO";

interface Pelicula {
  id: number;
  titulo: string;
  genero: string;
  duracion: number;
  horarios: string[];
}

interface Venta {
  id: number;
  peliculaId: number;
  horario: string;
  tipoBoleta: TipoBoleta;
  cantidad: number;
  precioUnitario: number;
  total: number;
  fecha: string;
}

const CAPACIDAD_SALA = 100;

const preciosBoleta: Record<TipoBoleta, number> = {
  ADULTO: 10,
  ESTUDIANTE: 7,
  NINO: 5,
};

const peliculas: Pelicula[] = [
  {
    id: 1,
    titulo: "Camino hacia el terror",
    genero: "Terror",
    duracion: 120,
    horarios: ["14:00", "17:00", "20:00"],
  },
  {
    id: 2,
    titulo: "Cars 3",
    genero: "Infantil",
    duracion: 105,
    horarios: ["13:00", "16:00", "19:00"],
  },
  {
    id: 3,
    titulo: "Scarface",
    genero: "Acción",
    duracion: 110,
    horarios: ["15:00", "18:00", "21:00"],
  },
];

let contadorVentas = 1;
const ventas: Venta[] = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function esTipoBoletaValido(tipo: string): tipo is TipoBoleta {
  return tipo === "ADULTO" || tipo === "ESTUDIANTE" || tipo === "NINO";
}

function buscarPeliculaPorId(id: number): Pelicula | undefined {
  return peliculas.find((p) => p.id === id);
}

function horarioValido(pelicula: Pelicula, horario: string): boolean {
  return pelicula.horarios.includes(horario);
}

function contarBoletasVendidas(peliculaId: number, horario: string): number {
  return ventas
    .filter((v) => v.peliculaId === peliculaId && v.horario === horario)
    .reduce((acum, v) => acum + v.cantidad, 0);
}

function asientosDisponibles(peliculaId: number, horario: string): number {
  const vendidas = contarBoletasVendidas(peliculaId, horario);
  return CAPACIDAD_SALA - vendidas;
}

function registrarVenta(
  peliculaId: number,
  horario: string,
  tipoBoleta: TipoBoleta,
  cantidad: number
): void {
  const pelicula = buscarPeliculaPorId(peliculaId);

  if (!pelicula) {
    console.log("\nLa película no existe.\n");
    return;
  }

  if (!horarioValido(pelicula, horario)) {
    console.log("\nEse horario no está disponible para esa película.\n");
    return;
  }

  if (cantidad <= 0 || isNaN(cantidad)) {
    console.log("\nLa cantidad debe ser mayor que 0.\n");
    return;
  }

  const disponibles = asientosDisponibles(peliculaId, horario);

  if (cantidad > disponibles) {
    console.log("\nNo hay suficientes asientos disponibles.");
    console.log(`Asientos disponibles: ${disponibles}\n`);
    return;
  }

  const precioUnitario = preciosBoleta[tipoBoleta];
  const total = precioUnitario * cantidad;

  const venta: Venta = {
    id: contadorVentas,
    peliculaId,
    horario,
    tipoBoleta,
    cantidad,
    precioUnitario,
    total,
    fecha: new Date().toLocaleString(),
  };

  ventas.push(venta);
  contadorVentas++;

  console.log("\nVenta registrada correctamente.");
  console.log(`Venta ID: ${venta.id}`);
  console.log(`Película: ${pelicula.titulo}`);
  console.log(`Horario: ${venta.horario}`);
  console.log(`Tipo de boleta: ${venta.tipoBoleta}`);
  console.log(`Cantidad: ${venta.cantidad}`);
  console.log(`Total: $${venta.total.toFixed(2)}`);
  console.log(`Asientos restantes: ${asientosDisponibles(peliculaId, horario)}\n`);
}

function mostrarPeliculas(): void {
  console.log("\nPELÍCULAS DISPONIBLES");
  console.log("--------------------------------------------------");

  const lista = peliculas.map((p) => {
    return `ID: ${p.id} | ${p.titulo} | Género: ${p.genero} | Duración: ${p.duracion} min | Horarios: ${p.horarios.join(
      ", "
    )}`;
  });

  lista.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------\n");
}

function mostrarVentas(): void {
  if (ventas.length === 0) {
    console.log("\nNo hay ventas registradas.\n");
    return;
  }

  console.log("\nVENTAS REALIZADAS");
  console.log("--------------------------------------------------");

  const lista = ventas.map((v) => {
    const pelicula = buscarPeliculaPorId(v.peliculaId);
    const titulo = pelicula ? pelicula.titulo : "Desconocida";

    return `ID: ${v.id} | Película: ${titulo} | Horario: ${v.horario} | Tipo: ${v.tipoBoleta} | Cantidad: ${v.cantidad} | Total: $${v.total.toFixed(
      2
    )}`;
  });

  lista.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------\n");
}

function generarReporte(): void {
  const ingresosTotales = ventas.reduce((acum, v) => acum + v.total, 0);

  const ocupacionPorPelicula = peliculas.map((p) => {
    const boletasVendidas = ventas
      .filter((v) => v.peliculaId === p.id)
      .reduce((acum, v) => acum + v.cantidad, 0);

    const totalPosible = p.horarios.length * CAPACIDAD_SALA;
    const porcentaje = totalPosible === 0 ? 0 : (boletasVendidas / totalPosible) * 100;

    return {
      titulo: p.titulo,
      boletasVendidas,
      porcentaje,
    };
  });

  const peliculasPopulares = ocupacionPorPelicula.filter((p) => p.porcentaje > 70);

  console.log("\nREPORTE GENERAL DEL CINE");
  console.log("--------------------------------------------------");
  console.log(`Ingresos totales: $${ingresosTotales.toFixed(2)}`);
  console.log("--------------------------------------------------");
  console.log("Ocupación por película:");

  ocupacionPorPelicula.forEach((p) => {
    console.log(
      `${p.titulo} | Boletas vendidas: ${p.boletasVendidas} | Ocupación: ${p.porcentaje.toFixed(2)}%`
    );
  });

  console.log("--------------------------------------------------");
  console.log("Películas populares (más del 70% de ocupación):");

  if (peliculasPopulares.length === 0) {
    console.log("Ninguna película supera el 70% de ocupación.");
  } else {
    peliculasPopulares.forEach((p) => console.log(p.titulo));
  }

  console.log("--------------------------------------------------\n");
}

function mostrarMenu(): void {
  console.log("========= SISTEMA DE BOLETAS DE CINE =========");
  console.log("1. Ver películas disponibles");
  console.log("2. Comprar boletas");
  console.log("3. Ver ventas realizadas");
  console.log("4. Generar reporte");
  console.log("5. Salir");
  console.log("=============================================");
}

function iniciarSistema(): void {
  mostrarMenu();

  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion) {
      case "1":
        mostrarPeliculas();
        iniciarSistema();
        break;

      case "2":
        rl.question("Ingrese el ID de la película: ", (idTexto) => {
          const peliculaId = Number(idTexto);

          rl.question("Ingrese el horario (ej: 14:00): ", (horario) => {
            rl.question(
              "Tipo de boleta (ADULTO, ESTUDIANTE, NINO): ",
              (tipoTexto) => {
                const tipo = tipoTexto.toUpperCase();

                if (!esTipoBoletaValido(tipo)) {
                  console.log("\nTipo de boleta inválido.\n");
                  iniciarSistema();
                  return;
                }

                rl.question("Cantidad de boletas: ", (cantidadTexto) => {
                  const cantidad = Number(cantidadTexto);
                  registrarVenta(peliculaId, horario, tipo, cantidad);
                  iniciarSistema();
                });
              }
            );
          });
        });
        break;

      case "3":
        mostrarVentas();
        iniciarSistema();
        break;

      case "4":
        generarReporte();
        iniciarSistema();
        break;

      case "5":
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
import * as readline from "readline";

type EstadoCliente = "ESPERANDO" | "ATENDIDO";

interface Cliente {
  turno: number;
  nombre: string;
  estado: EstadoCliente;
  horaLlegada: number;
  horaInicioAtencion: number | null;
  horaFinAtencion: number | null;
  tiempoEspera: number | null;
  tiempoAtencion: number | null;
}

let contadorTurnos = 1;

const fila: Cliente[] = [];
const historial: Cliente[] = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function agregarCliente(nombre: string): void {
  const cliente: Cliente = {
    turno: contadorTurnos,
    nombre: nombre.trim() === "" ? "Cliente" : nombre.trim(),
    estado: "ESPERANDO",
    horaLlegada: Date.now(),
    horaInicioAtencion: null,
    horaFinAtencion: null,
    tiempoEspera: null,
    tiempoAtencion: null,
  };

  fila.push(cliente);
  contadorTurnos++;

  console.log(`\nCliente agregado.`);
  console.log(`Nombre: ${cliente.nombre}`);
  console.log(`Turno asignado: ${cliente.turno}\n`);
}

function atenderCliente(): void {
  if (fila.length === 0) {
    console.log("\nNo hay clientes en espera.\n");
    return;
  }

  const cliente = fila.shift();

  if (!cliente) {
    console.log("\nError interno.\n");
    return;
  }

  cliente.horaInicioAtencion = Date.now();
  cliente.tiempoEspera = Math.floor(
    (cliente.horaInicioAtencion - cliente.horaLlegada) / 1000
  );

  rl.question(
    `Ingrese la duración de la atención en segundos para el turno ${cliente.turno}: `,
    (duracionTexto) => {
      const duracion = Number(duracionTexto);

      if (isNaN(duracion) || duracion <= 0) {
        console.log("\nDuración inválida. Atención cancelada.\n");
        fila.unshift(cliente);
        return;
      }

      cliente.horaFinAtencion = cliente.horaInicioAtencion + duracion * 1000;
      cliente.tiempoAtencion = duracion;
      cliente.estado = "ATENDIDO";

      historial.push(cliente);

      console.log("\nCliente atendido correctamente.");
      console.log(`Turno: ${cliente.turno}`);
      console.log(`Nombre: ${cliente.nombre}`);
      console.log(`Tiempo de espera: ${cliente.tiempoEspera} segundos`);
      console.log(`Tiempo de atención: ${cliente.tiempoAtencion} segundos\n`);
    }
  );
}

function mostrarFila(): void {
  if (fila.length === 0) {
    console.log("\nNo hay clientes esperando.\n");
    return;
  }

  console.log("\nCLIENTES EN FILA");
  console.log("--------------------------------");

  const lista = fila.map((c) => {
    return `Turno: ${c.turno} | Nombre: ${c.nombre}`;
  });

  lista.forEach((linea) => console.log(linea));

  console.log("--------------------------------\n");
}

function mostrarHistorial(): void {
  if (historial.length === 0) {
    console.log("\nNo hay clientes atendidos todavía.\n");
    return;
  }

  console.log("\nHISTORIAL DE ATENCIONES");
  console.log("--------------------------------------------------");

  const lista = historial.map((c) => {
    return `Turno: ${c.turno} | Nombre: ${c.nombre} | Espera: ${c.tiempoEspera}s | Atención: ${c.tiempoAtencion}s`;
  });

  lista.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------\n");
}

function mostrarEstadisticas(): void {
  const esperando = fila.filter((c) => c.estado === "ESPERANDO");
  const atendidos = historial.filter((c) => c.estado === "ATENDIDO");

  const totalEsperando = esperando.length;
  const totalAtendidos = atendidos.length;

  const promedioEspera =
    totalAtendidos === 0
      ? 0
      : atendidos.reduce((acum, c) => acum + (c.tiempoEspera ?? 0), 0) /
        totalAtendidos;

  const promedioAtencion =
    totalAtendidos === 0
      ? 0
      : atendidos.reduce((acum, c) => acum + (c.tiempoAtencion ?? 0), 0) /
        totalAtendidos;

  console.log("\nESTADÍSTICAS DEL SISTEMA");
  console.log("--------------------------------------------------");
  console.log(`Clientes esperando: ${totalEsperando}`);
  console.log(`Clientes atendidos: ${totalAtendidos}`);
  console.log(`Promedio de espera: ${promedioEspera.toFixed(2)} segundos`);
  console.log(`Promedio de atención: ${promedioAtencion.toFixed(2)} segundos`);
  console.log("--------------------------------------------------\n");
}

function mostrarMenu(): void {
  console.log("========= SISTEMA DE TURNOS (FIFO) =========");
  console.log("1. Llegada de cliente (asignar turno)");
  console.log("2. Atender siguiente cliente");
  console.log("3. Ver fila de espera");
  console.log("4. Ver historial de atendidos");
  console.log("5. Ver estadísticas");
  console.log("6. Salir");
  console.log("===========================================");
}

function iniciarSistema(): void {
  mostrarMenu();

  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion) {
      case "1":
        rl.question("Nombre del cliente: ", (nombre) => {
          agregarCliente(nombre);
          iniciarSistema();
        });
        break;

      case "2":
        atenderCliente();
        setTimeout(() => iniciarSistema(), 300);
        break;

      case "3":
        mostrarFila();
        iniciarSistema();
        break;

      case "4":
        mostrarHistorial();
        iniciarSistema();
        break;

      case "5":
        mostrarEstadisticas();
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
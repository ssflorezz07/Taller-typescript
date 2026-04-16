import * as readline from "readline";

interface Transaccion {
  id: number;
  tipo: "DEPOSITO" | "RETIRO";
  monto: number;
  fecha: string;
  saldoResultante: number;
}

interface CuentaBancaria {
  titular: string;
  saldo: number;
  transacciones: Transaccion[];
}

const cuenta: CuentaBancaria = {
  titular: "",
  saldo: 0,
  transacciones: [],
};

let contadorTransacciones = 1;

function consultarSaldo(cuenta: CuentaBancaria): void {
  console.log("\nCONSULTA DE SALDO");
  console.log(`Titular: ${cuenta.titular}`);
  console.log(`Saldo actual: $${cuenta.saldo}\n`);
}

function depositarDinero(cuenta: CuentaBancaria, monto: number): void {
  if (monto <= 0) {
    console.log("\nError: El monto a depositar debe ser positivo.\n");
    return;
  }

  cuenta.saldo += monto;

  const nuevaTransaccion: Transaccion = {
    id: contadorTransacciones,
    tipo: "DEPOSITO",
    monto: monto,
    fecha: new Date().toLocaleString(),
    saldoResultante: cuenta.saldo,
  };

  cuenta.transacciones.push(nuevaTransaccion);
  contadorTransacciones++;

  console.log(`\nDepósito realizado con éxito: $${monto}`);
  console.log(`Saldo actual: $${cuenta.saldo}\n`);
}

function retirarDinero(cuenta: CuentaBancaria, monto: number): void {
  if (monto <= 0) {
    console.log("\nError: El monto a retirar debe ser positivo.\n");
    return;
  }

  if (monto > cuenta.saldo) {
    console.log("\nFondos insuficientes. No se puede retirar esa cantidad.\n");
    return;
  }

  cuenta.saldo -= monto;

  const nuevaTransaccion: Transaccion = {
    id: contadorTransacciones,
    tipo: "RETIRO",
    monto: monto,
    fecha: new Date().toLocaleString(),
    saldoResultante: cuenta.saldo,
  };

  cuenta.transacciones.push(nuevaTransaccion);
  contadorTransacciones++;

  console.log(`\nRetiro realizado con éxito: $${monto}`);
  console.log(`Saldo actual: $${cuenta.saldo}\n`);
}

function mostrarEstadoCuenta(cuenta: CuentaBancaria): void {
  console.log("\nESTADO DE CUENTA");
  console.log(`Titular: ${cuenta.titular}`);
  console.log("--------------------------------------------------");

  if (cuenta.transacciones.length === 0) {
    console.log("No hay transacciones registradas.\n");
    return;
  }

  const listaFormateada = cuenta.transacciones.map((t) => {
    return `ID: ${t.id} | ${t.tipo} | Monto: $${t.monto} | Fecha: ${t.fecha} | Saldo resultante: $${t.saldoResultante}`;
  });

  listaFormateada.forEach((linea) => console.log(linea));

  console.log("--------------------------------------------------");

  const totalDepositado = cuenta.transacciones
    .filter((t) => t.tipo === "DEPOSITO")
    .reduce((acum, t) => acum + t.monto, 0);

  const totalRetirado = cuenta.transacciones
    .filter((t) => t.tipo === "RETIRO")
    .reduce((acum, t) => acum + t.monto, 0);

  console.log(`Total depositado: $${totalDepositado}`);
  console.log(`Total retirado: $${totalRetirado}`);
  console.log(`Saldo actual final: $${cuenta.saldo}\n`);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function mostrarMenu(): void {
  console.log("========= CAJERO AUTOMATICO =========");
  console.log("1. Consultar saldo");
  console.log("2. Depositar dinero");
  console.log("3. Retirar dinero");
  console.log("4. Estado de cuenta");
  console.log("5. Salir");
  console.log("=====================================");
}

function iniciarCajero(): void {
  mostrarMenu();

  rl.question("Seleccione una opción: ", (opcion) => {
    switch (opcion) {
      case "1":
        consultarSaldo(cuenta);
        iniciarCajero();
        break;

      case "2":
        rl.question("Ingrese el monto a depositar: ", (montoTexto) => {
          const monto = Number(montoTexto);
          depositarDinero(cuenta, monto);
          iniciarCajero();
        });
        break;

      case "3":
        rl.question("Ingrese el monto a retirar: ", (montoTexto) => {
          const monto = Number(montoTexto);
          retirarDinero(cuenta, monto);
          iniciarCajero();
        });
        break;

      case "4":
        mostrarEstadoCuenta(cuenta);
        iniciarCajero();
        break;

      case "5":
        console.log("\nGracias por usar el cajero. Hasta luego.\n");
        rl.close();
        break;

      default:
        console.log("\nOpción inválida. Intente de nuevo.\n");
        iniciarCajero();
        break;
    }
  });
}

rl.question("Ingrese el nombre del titular: ", (nombre) => {
  cuenta.titular = nombre.trim() === "" ? "Usuario" : nombre.trim();
  console.log(`\nBienvenido/a, ${cuenta.titular}.\n`);
  iniciarCajero();
});
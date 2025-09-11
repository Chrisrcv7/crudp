// Obtener elementos del DOM
const registroForm = document.getElementById("registroForm");
const nombreInput = document.getElementById("nombre");
const fechaNacimientoInput = document.getElementById("fechaNacimiento");
const horaEntradaInput = document.getElementById("horaEntrada");
const horaSalidaInput = document.getElementById("horaSalida");
const lunesCheckbox = document.getElementById("lunes");
const martesCheckbox = document.getElementById("martes");
const miercolesCheckbox = document.getElementById("miercoles");
const juevesCheckbox = document.getElementById("jueves");
const viernesCheckbox = document.getElementById("viernes");
const recorridoCheckbox = document.getElementById("recorrido");
const fechaIngresoCorteInput = document.getElementById("fechaIngresoCorte");
const observacionesInput = document.getElementById("observaciones");
const costoMensualInput = document.getElementById("costoMensual");
const prepagoRadio = document.getElementById("prepago");
const pospagoRadio = document.getElementById("pospago");
const guardarBtn = document.getElementById("guardarBtn");
const actualizarBtn = document.getElementById("actualizarBtn");
const registroIdInput = document.getElementById("registroId");
const registrosTable = document.getElementById("registrosTable");
const alertasDiv = document.getElementById("alertas");
const habilitarEdicionCheckbox = document.getElementById("habilitarEdicion");
const edadDetalladaDiv = document.getElementById("edadDetallada");

let columnaOrdenada = null;
let ordenAscendente = true;

// Funciones
function calcularEdad(fechaNacimiento) {
    const fechaNac = new Date(fechaNacimiento);
    const hoy = new Date();

    let edadAnios = hoy.getFullYear() - fechaNac.getFullYear();
    let edadMeses = hoy.getMonth() - fechaNac.getMonth();
    let edadDias = hoy.getDate() - fechaNac.getDate();

    if (edadMeses < 0 || (edadMeses === 0 && edadDias < 0)) {
        edadAnios--;
        edadMeses += 12;
        if (edadDias < 0) {
            const ultimoDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate();
            edadDias += ultimoDiaMesAnterior;
            edadMeses--;
        }
    }

    return {
        anios: edadAnios,
        meses: edadMeses,
        dias: edadDias
    };
}

function enmascararFechaCorte(fecha) {
    const fechaObj = new Date(fecha);
    const mes = 'XX'; //fechaObj.getMonth().toString().padStart(2, 'X');
    const anio = 'X'; //fechaObj.getFullYear().toString().slice(-1);
    return `${fechaObj.getDate()}/${mes}/${anio}`;
}

function actualizarTabla() {
  const registros = obtenerDelStorage();
  const tbody = registrosTable.querySelector("tbody");
  tbody.innerHTML = ""; // Limpiar la tabla

  registros.forEach(registro => {
      const edadCalculada = calcularEdad(registro.fechaNacimiento);
      const edadTexto = `${edadCalculada.anios} años, ${edadCalculada.meses} meses, ${edadCalculada.dias} días`;
      const diasSeleccionados = registro.diasSemana ? registro.diasSemana.map(dia => dia.substring(0, 2)).join(', ') : ''; // Obtener las iniciales
      const fechaCorteEnmascarada = enmascararFechaCorte(registro.fechaIngresoCorte);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${registro.nombre}</td>
        <td>${edadTexto}</td>
        <td>${registro.horaEntrada}</td>
        <td>${registro.horaSalida}</td>
        <td>${diasSeleccionados}</td>
        <td>${registro.recorrido ? 'Sí' : 'No'}</td>
        <td>${fechaCorteEnmascarada}</td>
        <td>${registro.costoMensual}</td>
        <td>${registro.tipoCliente}</td>
        <td>${registro.estadoPago || 'Pendiente'}</td>
        <td>
          <button class="editarBtn" data-id="${registro.id}">Editar</button>
          <button class="eliminarBtn" data-id="${registro.id}">Eliminar</button>
          <button class="pagarBtn" data-id="${registro.id}">Pagar</button>
        </td>
      `;
      tbody.appendChild(tr);
  });

  // Agregar event listeners a los botones dinámicamente
  document.querySelectorAll('.editarBtn').forEach(button => {
    button.addEventListener('click', () => editarRegistro(button.dataset.id));
    button.disabled = !habilitarEdicionCheckbox.checked; // Deshabilitar si el checkbox no está marcado
  });

  document.querySelectorAll('.eliminarBtn').forEach(button => {
    button.addEventListener('click', () => eliminarRegistro(button.dataset.id));
    button.disabled = !habilitarEdicionCheckbox.checked; // Deshabilitar si el checkbox no está marcado
  });

    document.querySelectorAll('.pagarBtn').forEach(button => {
    button.addEventListener('click', () => registrarPago(button.dataset.id));
    button.disabled = !habilitarEdicionCheckbox.checked; // Deshabilitar si el checkbox no está marcado
  });
}

function guardarRegistro() {
  const nombre = nombreInput.value;
  const fechaNacimiento = fechaNacimientoInput.value;
  const horaEntrada = horaEntradaInput.value;
  const horaSalida = horaSalidaInput.value;
  const diasSemana = Array.from(document.querySelectorAll('input[name="diasSemana"]:checked')).map(checkbox => checkbox.value);
  const recorrido = recorridoCheckbox.checked;
  const fechaIngresoCorte = fechaIngresoCorteInput.value;
  const observaciones = observacionesInput.value;
  const costoMensual = parseFloat(costoMensualInput.value);
  const tipoCliente = prepagoRadio.checked ? "Prepago" : "Pospago";

  const registro = {
    id: generarIdUnico(),
    nombre,
    fechaNacimiento,
    horaEntrada,
    horaSalida,
    diasSemana,
    recorrido,
    fechaIngresoCorte,
    observaciones,
    costoMensual,
    tipoCliente
  };

  let registros = obtenerDelStorage();
  registros.push(registro);
  guardarEnStorage(registros);
  registroForm.reset();
  actualizarTabla();
}

function editarRegistro(id) {
  const registros = obtenerDelStorage();
  const registro = registros.find(registro => registro.id === id);

  if (registro) {
    nombreInput.value = registro.nombre;
    fechaNacimientoInput.value = registro.fechaNacimiento;
    horaEntradaInput.value = registro.horaEntrada;
    horaSalidaInput.value = registro.horaSalida;

    // Marcar los checkboxes de los días de la semana
    document.querySelectorAll('input[name="diasSemana"]').forEach(checkbox => {
      checkbox.checked = registro.diasSemana && registro.diasSemana.includes(checkbox.value);
    });

    recorridoCheckbox.checked = registro.recorrido;
    fechaIngresoCorteInput.value = registro.fechaIngresoCorte;
    observacionesInput.value = registro.observaciones;
    costoMensualInput.value = registro.costoMensual;
    if (registro.tipoCliente === "Prepago") {
      prepagoRadio.checked = true;
    } else {
      pospagoRadio.checked = true;
    }
    registroIdInput.value = registro.id;

    guardarBtn.style.display = "none";
    actualizarBtn.style.display = "inline-block";
  }
}

function actualizarRegistro() {
  const id = registroIdInput.value;
  const nombre = nombreInput.value;
  const fechaNacimiento = fechaNacimientoInput.value;
  const horaEntrada = horaEntradaInput.value;
  const horaSalida = horaSalidaInput.value;
  const diasSemana = Array.from(document.querySelectorAll('input[name="diasSemana"]:checked')).map(checkbox => checkbox.value);
  const recorrido = recorridoCheckbox.checked;
  const fechaIngresoCorte = fechaIngresoCorteInput.value;
  const observaciones = observacionesInput.value;
  const costoMensual = parseFloat(costoMensualInput.value);
  const tipoCliente = prepagoRadio.checked ? "Prepago" : "Pospago";

  const newData = {
    nombre,
    fechaNacimiento,
    horaEntrada,
    horaSalida,
    diasSemana,
    recorrido,
    fechaIngresoCorte,
    observaciones,
    costoMensual,
    tipoCliente
  };

  actualizarEnStorage(id, newData);
  registroForm.reset();
  guardarBtn.style.display = "inline-block";
  actualizarBtn.style.display = "none";
  actualizarTabla();
}

function eliminarRegistro(id) {
  if (confirm("¿Seguro que quieres eliminar este registro?")) {
    eliminarDelStorage(id);
    actualizarTabla();
  }
}

function registrarPago(id) {
    const registros = obtenerDelStorage();
    const registro = registros.find(registro => registro.id === id);

    if (registro) {
        // Aquí puedes mostrar un prompt o un modal para que el usuario ingrese el monto pagado
        const montoPagado = prompt(`Ingrese el monto pagado para ${registro.nombre}:`, registro.costoMensual);

        if (montoPagado !== null && !isNaN(montoPagado)) {
            const monto = parseFloat(montoPagado);
            if (monto >= 0) {
                // Actualizar el estado de pago
                registro.montoPagado = monto;
                registro.estadoPago = (monto >= registro.costoMensual) ? 'Pagado' : 'Pendiente';

                // Actualizar el registro en el almacenamiento
                actualizarEnStorage(id, registro);
                actualizarTabla();
            } else {
                alert('Por favor, ingrese un monto válido.');
            }
        }
    }
}

function verificarPagosVencidos() {
    const registros = obtenerDelStorage();
    const alertas = [];
    const hoy = new Date();

    registros.forEach(registro => {
        if (registro.tipoCliente === 'Pospago' && registro.estadoPago !== 'Pagado') {
            const fechaCorte = new Date(registro.fechaIngresoCorte);
            const fechaVencimiento = new Date(fechaCorte);
            fechaVencimiento.setDate(fechaCorte.getDate() + 5); // 5 días de gracia

            if (hoy > fechaVencimiento) {
                const fechaCorteEnmascarada = enmascararFechaCorte(registro.fechaIngresoCorte);
                alertas.push(`Pago vencido para ${registro.nombre}. Fecha de corte: ${fechaCorteEnmascarada}`);
            }
        }
    });

    mostrarAlertas(alertas);
}

function mostrarAlertas(alertas) {
    alertasDiv.innerHTML = ''; // Limpiar alertas existentes

    if (alertas.length > 0) {
        alertas.forEach(alerta => {
            const p = document.createElement('p');
            p.textContent = alerta;
            alertasDiv.appendChild(p);
        });
    } else {
        alertasDiv.textContent = 'No hay alertas.';
    }
}

function actualizarEstadoBotones() {
  const disabled = !habilitarEdicionCheckbox.checked;
  document.querySelectorAll('.editarBtn, .eliminarBtn, .pagarBtn').forEach(button => {
    button.disabled = disabled;
  });
}

function ordenarTabla(columna) {
  const registros = obtenerDelStorage();

  if (columnaOrdenada === columna) {
    ordenAscendente = !ordenAscendente;
  } else {
    columnaOrdenada = columna;
    ordenAscendente = true;
  }

  registros.sort((a, b) => {
    let valorA = a[columna];
    let valorB = b[columna];

    if (typeof valorA === 'string') {
      valorA = valorA.toLowerCase();
      valorB = valorB.toLowerCase();
    }

    if (valorA < valorB) {
      return ordenAscendente ? -1 : 1;
    }
    if (valorA > valorB) {
      return ordenAscendente ? 1 : -1;
    }
    return 0;
  });

  guardarEnStorage(registros); // Guardar la lista ordenada
  actualizarTabla();
}

// Event Listeners
guardarBtn.addEventListener("click", guardarRegistro);
actualizarBtn.addEventListener("click", actualizarRegistro);
habilitarEdicionCheckbox.addEventListener("change", () => {
    actualizarEstadoBotones(); // Actualiza el estado de los botones
});

// Event listeners para ordenar las columnas
document.querySelectorAll('th[data-columna]').forEach(th => {
  th.addEventListener('click', () => ordenarTabla(th.dataset.columna));
});

// Inicialización
actualizarTabla();
verificarPagosVencidos(); // Verificar alertas al cargar la página
actualizarEstadoBotones(); // Establecer el estado inicial de los botones

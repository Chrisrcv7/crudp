// Obtener elementos del DOM
const registroForm = document.getElementById("registroForm");
const nombreInput = document.getElementById("nombre");
const fechaIngresoInput = document.getElementById("fechaIngreso");
const edadInput = document.getElementById("edad");
const horarioInput = document.getElementById("horario");
const fechaCorteInput = document.getElementById("fechaCorte");
const observacionesInput = document.getElementById("observaciones");
const costoMensualInput = document.getElementById("costoMensual");
const prepagoRadio = document.getElementById("prepago");
const pospagoRadio = document.getElementById("pospago");
const guardarBtn = document.getElementById("guardarBtn");
const actualizarBtn = document.getElementById("actualizarBtn");
const registroIdInput = document.getElementById("registroId");
const registrosTable = document.getElementById("registrosTable");
const alertasDiv = document.getElementById("alertas");
const filtroFechaInput = document.getElementById("filtroFecha");
const filtrarBtn = document.getElementById("filtrarBtn");

// Funciones
function actualizarTabla() {
  const registros = obtenerDelStorage();
  const tbody = registrosTable.querySelector("tbody");
  tbody.innerHTML = ""; // Limpiar la tabla

  registros.forEach(registro => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${registro.nombre}</td>
      <td>${registro.fechaIngreso}</td>
      <td>${registro.edad}</td>
      <td>${registro.horario}</td>
      <td>${registro.fechaCorte}</td>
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
  });

  document.querySelectorAll('.eliminarBtn').forEach(button => {
    button.addEventListener('click', () => eliminarRegistro(button.dataset.id));
  });

    document.querySelectorAll('.pagarBtn').forEach(button => {
    button.addEventListener('click', () => registrarPago(button.dataset.id));
  });
}

function guardarRegistro() {
  const nombre = nombreInput.value;
  const fechaIngreso = fechaIngresoInput.value;
  const edad = parseInt(edadInput.value);
  const horario = horarioInput.value;
  const fechaCorte = fechaCorteInput.value;
  const observaciones = observacionesInput.value;
  const costoMensual = parseFloat(costoMensualInput.value);
  const tipoCliente = prepagoRadio.checked ? "Prepago" : "Pospago";

  const registro = {
    id: generarIdUnico(),
    nombre,
    fechaIngreso,
    edad,
    horario,
    fechaCorte,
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
    fechaIngresoInput.value = registro.fechaIngreso;
    edadInput.value = registro.edad;
    horarioInput.value = registro.horario;
    fechaCorteInput.value = registro.fechaCorte;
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
  const fechaIngreso = fechaIngresoInput.value;
  const edad = parseInt(edadInput.value);
  const horario = horarioInput.value;
  const fechaCorte = fechaCorteInput.value;
  const observaciones = observacionesInput.value;
  const costoMensual = parseFloat(costoMensualInput.value);
  const tipoCliente = prepagoRadio.checked ? "Prepago" : "Pospago";

  const newData = {
    nombre,
    fechaIngreso,
    edad,
    horario,
    fechaCorte,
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

function filtrarPorFecha() {
  const fechaFiltro = filtroFechaInput.value;
  if (!fechaFiltro) {
    actualizarTabla(); // Si no hay fecha, muestra todos los registros
    return;
  }

  const registros = obtenerDelStorage();
  const registrosFiltrados = registros.filter(registro => registro.fechaIngreso === fechaFiltro);
  mostrarRegistrosFiltrados(registrosFiltrados);
}

function mostrarRegistrosFiltrados(registros) {
    const tbody = registrosTable.querySelector("tbody");
    tbody.innerHTML = ""; // Limpiar la tabla

    registros.forEach(registro => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${registro.nombre}</td>
        <td>${registro.fechaIngreso}</td>
        <td>${registro.edad}</td>
        <td>${registro.horario}</td>
        <td>${registro.fechaCorte}</td>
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
    });

    document.querySelectorAll('.eliminarBtn').forEach(button => {
      button.addEventListener('click', () => eliminarRegistro(button.dataset.id));
    });

      document.querySelectorAll('.pagarBtn').forEach(button => {
      button.addEventListener('click', () => registrarPago(button.dataset.id));
    });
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
            const fechaCorte = new Date(registro.fechaCorte);
            const fechaVencimiento = new Date(fechaCorte);
            fechaVencimiento.setDate(fechaCorte.getDate() + 5); // 5 días de gracia

            if (hoy > fechaVencimiento) {
                alertas.push(`Pago vencido para ${registro.nombre}. Fecha de corte: ${registro.fechaCorte}`);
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

// Event Listeners
guardarBtn.addEventListener("click", guardarRegistro);
actualizarBtn.addEventListener("click", actualizarRegistro);
filtrarBtn.addEventListener("click", filtrarPorFecha);

// Inicialización
actualizarTabla();
verificarPagosVencidos(); // Verificar alertas al cargar la página

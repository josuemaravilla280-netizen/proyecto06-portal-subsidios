// Base de datos de programas por empresa
const programasPorEmpresa = {
  "Ministerio de Agricultura": ["Paquete agrícola", ],
  "FUSAL": ["Programa horizonte", ]
};

// Estado inicial en localStorage
let estado = JSON.parse(localStorage.getItem('portalBeneficios')) || {
  config: {
    empresa: "Ministerio de Agricultura",
    programa: "Paquete agrícola",
    cupo: 0,
    asunto: "Beneficio Disponible",
    mensaje: "Hola {nombre}, tu beneficio ya está listo para ser retirado."
  },
  beneficiarios: [],
  consultas: [],
  notificaciones: []
};

function guardarEstado() {
  localStorage.setItem('portalBeneficios', JSON.stringify(estado));
  actualizarInterfaz();
}

function reiniciarDatos() {
  if (confirm("¿Estás seguro de reiniciar todos los datos del sistema?")) {
    localStorage.removeItem('portalBeneficios');
    location.reload();
  }
}

// Navegación entre pestañas
function cambiarVista(vista, boton) {
  document.getElementById('vista-admin').classList.add('hidden');
  document.getElementById('vista-operador').classList.add('hidden');
  document.getElementById('vista-beneficiario').classList.add('hidden');
  
  document.getElementById('vista-' + vista).classList.remove('hidden');
  
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  boton.classList.add('active');
  actualizarInterfaz();
}

// ==========================================
// LÓGICA 1: ADMINISTRADOR
// ==========================================
const selectEmpresa = document.getElementById('adminEmpresa');
const selectPrograma = document.getElementById('adminPrograma');

selectEmpresa.addEventListener('change', function() {
  const opciones = programasPorEmpresa[this.value] || [];
  selectPrograma.innerHTML = '<option value="" disabled selected>Ej. Selecciona un programa...</option>';
  selectPrograma.disabled = false;
  opciones.forEach(prog => {
    selectPrograma.innerHTML += `<option value="${prog}">${prog}</option>`;
  });
});

document.getElementById('adminAsunto').addEventListener('input', e => {
  document.getElementById('previewAsunto').textContent = e.target.value || '[Asunto del mensaje]';
});

document.getElementById('adminMensaje').addEventListener('input', e => {
  const texto = e.target.value.replace(/{nombre}/gi, 'Juan José Pérez');
  document.getElementById('previewCuerpo').textContent = texto || 'Escribe un mensaje a la izquierda...';
});

document.getElementById('formAdmin').addEventListener('submit', function(e) {
  e.preventDefault();
  estado.config = {
    empresa: selectEmpresa.value,
    programa: selectPrograma.value,
    cupo: parseInt(document.getElementById('adminCupo').value),
    asunto: document.getElementById('adminAsunto').value,
    mensaje: document.getElementById('adminMensaje').value
  };
  guardarEstado();
  alert("¡Configuración guardada! El programa por defecto y el cupo ya están activos en la vista Operador.");
});

// ==========================================
// LÓGICA 2: OPERADOR
// ==========================================
document.getElementById('formOperador').addEventListener('submit', function(e) {
  e.preventDefault();
  if (estado.config.cupo > 0 && estado.beneficiarios.length >= estado.config.cupo) {
    alert("Has alcanzado el cupo máximo asignado por el Administrador.");
    return;
  }

  const nuevo = {
    id: Date.now(),
    dui: document.getElementById('opDui').value,
    nombre: document.getElementById('opNombre').value,
    telefono: document.getElementById('opTelefono').value,
    programa: document.getElementById('opPrograma').value,
    notificado: false
  };

  estado.beneficiarios.push(nuevo);
  this.reset();
  guardarEstado();
});

function notificarBeneficiario(id) {
  const ben = estado.beneficiarios.find(b => b.id === id);
  if (!ben) return;

  ben.notificado = true;
  const mensajePersonalizado = estado.config.mensaje.replace(/{nombre}/gi, ben.nombre);

  estado.notificaciones.unshift({
    dui: ben.dui,
    nombre: ben.nombre,
    asunto: estado.config.asunto,
    mensaje: mensajePersonalizado,
    hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  guardarEstado();
  alert(`Notificación enviada a ${ben.nombre} (${ben.telefono})`);
}

// ==========================================
// LÓGICA 3: BENEFICIARIO
// ==========================================
document.getElementById('formBeneficiario').addEventListener('submit', function(e) {
  e.preventDefault();
  const nuevaConsulta = {
    nombre: document.getElementById('benNombre').value,
    dui: document.getElementById('benDui').value,
    mensaje: document.getElementById('benMensaje').value,
    hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  estado.consultas.unshift(nuevaConsulta);
  this.reset();
  guardarEstado();
  alert("Tu consulta ha sido enviada al operador.");
});

// ==========================================
// RENDERIZADO GENERAL DE DATOS
// ==========================================
function actualizarInterfaz() {
  const totalReg = estado.beneficiarios.length;
  const totalNotif = estado.beneficiarios.filter(b => b.notificado).length;
  const pendientes = totalReg - totalNotif;
  const faltan = Math.max(0, estado.config.cupo - totalReg);

  // KPIs Admin
  document.getElementById('adminTotalReg').textContent = totalReg;
  document.getElementById('adminNotificados').textContent = totalNotif;
  document.getElementById('adminConsultasCount').textContent = estado.consultas.length;

  // KPIs Operador
  document.getElementById('opCupo').textContent = estado.config.cupo;
  document.getElementById('opRegistrados').textContent = totalReg;
  document.getElementById('opFaltan').textContent = faltan;
  document.getElementById('opPendientes').textContent = pendientes;

  // Seleccionar programa por defecto en Operador
  const opProgSelect = document.getElementById('opPrograma');
  if (estado.config.programa) {
    if (![...opProgSelect.options].some(o => o.value === estado.config.programa)) {
      opProgSelect.innerHTML += `<option value="${estado.config.programa}">${estado.config.programa}</option>`;
    }
    opProgSelect.value = estado.config.programa;
  }

  // Tabla Personas Registradas (Operador)
  const tbodyBen = document.getElementById('tablaBeneficiarios');
  tbodyBen.innerHTML = estado.beneficiarios.map(b => `
    <tr>
      <td>${b.dui}</td>
      <td>${b.nombre}</td>
      <td>${b.telefono}</td>
      <td>${b.programa}</td>
      <td><span class="badge ${b.notificado ? 'badge-notificado' : 'badge-pendiente'}">${b.notificado ? 'Notificado' : 'Pendiente'}</span></td>
      <td>
        ${!b.notificado ? `<button class="btn-success" onclick="notificarBeneficiario(${b.id})">Notificar</button>` : '✓ Enviado'}
      </td>
    </tr>
  `).join('');

  // Tabla Consultas (Operador)
  const tbodyCons = document.getElementById('tablaConsultasOp');
  tbodyCons.innerHTML = estado.consultas.map(c => `
    <tr>
      <td><strong>${c.nombre}</strong> (${c.dui})</td>
      <td>${c.mensaje}</td>
      <td>${c.hora}</td>
      <td><span class="badge badge-pendiente">Recibida</span></td>
    </tr>
  `).join('');

  // Bandeja de Notificaciones (Beneficiario)
  document.getElementById('listaNotificaciones').innerHTML = estado.notificaciones.length 
    ? estado.notificaciones.map(n => `
        <div class="feed-item notif">
          <strong style="color: #34d399;">${n.asunto}</strong> <small style="float:right; color:#64748b;">${n.hora}</small>
          <div style="font-size: 12px; color: #94a3b8; margin: 4px 0;">Para: ${n.nombre} (${n.dui})</div>
          <p style="margin: 5px 0 0 0;">${n.mensaje}</p>
        </div>
      `).join('')
    : '<p style="color:#64748b;">No hay notificaciones aún.</p>';

  // Historial Consultas (Beneficiario)
  document.getElementById('listaConsultasBen').innerHTML = estado.consultas.length
    ? estado.consultas.map(c => `
        <div class="feed-item consulta">
          <strong>${c.nombre} (${c.dui})</strong> <small style="float:right; color:#64748b;">${c.hora}</small>
          <p style="margin: 5px 0 0 0;">${c.mensaje}</p>
        </div>
      `).join('')
    : '<p style="color:#64748b;">No has enviado consultas.</p>';
}

// Cargar datos al iniciar
actualizarInterfaz();

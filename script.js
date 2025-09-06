let usuarios = [];
let accionActual = null;
let usuarioAEliminar = null;

const formulario = document.getElementById('formularioRegistro');
const listaUsuarios = document.getElementById('listaUsuarios');
const mensajeVacio = document.querySelector('.mensaje-vacio');
const modal = document.getElementById('modalConfirmacion');
const mensajeConfirmacion = document.getElementById('mensajeConfirmacion');
const btnConfirmar = document.getElementById('btnConfirmar');
const btnCancelar = document.getElementById('btnCancelar');
const notificacion = document.getElementById('notificacion');
const mensajeNotificacion = document.getElementById('mensajeNotificacion');
const cerrarNotificacion = document.getElementById('cerrarNotificacion');
const btnLimpiar = document.getElementById('btnLimpiar');
const btnLimpiarLista = document.getElementById('btnLimpiarLista');
const btnExportar = document.getElementById('btnExportar');
const buscarUsuario = document.getElementById('buscarUsuario');
const filtrarCiudad = document.getElementById('filtrarCiudad');

const totalUsuarios = document.getElementById('totalUsuarios');
const promedioEdad = document.getElementById('promedioEdad');
const ciudadPopular = document.getElementById('ciudadPopular');

document.addEventListener('DOMContentLoaded', () => {
  cargarUsuariosGuardados();
  actualizarEstadisticas();
  configurarEventListeners();
});

function configurarEventListeners() {
  formulario.addEventListener('submit', manejarRegistro);
  btnLimpiar.addEventListener('click', limpiarFormulario);

  buscarUsuario.addEventListener('input', filtrarUsuarios);
  filtrarCiudad.addEventListener('change', filtrarUsuarios);

  btnLimpiarLista.addEventListener('click', confirmarLimpiarLista);
  btnExportar.addEventListener('click', exportarUsuarios);

  btnConfirmar.addEventListener('click', confirmarAccion);
  btnCancelar.addEventListener('click', cerrarModal);

  cerrarNotificacion.addEventListener('click', () => {
    notificacion.classList.remove('visible');
  });
}

function manejarRegistro(evento) {
  evento.preventDefault();

  // Validar el formulario
  if (!validarFormulario()) {
    return;
  }

  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const edad = parseInt(document.getElementById('edad').value);
  const telefono = document.getElementById('telefono').value.trim();
  const ciudad = document.getElementById('ciudad').value;

  // Obtener intereses seleccionados
  const interesesCheckboxes = document.querySelectorAll('input[name="intereses"]:checked');
  const intereses = Array.from(interesesCheckboxes).map(checkbox => checkbox.value);

  // Crear objeto de usuario
  const nuevoUsuario = {
    id: generarId(),
    nombre,
    email,
    edad,
    telefono,
    ciudad,
    intereses,
    fechaRegistro: new Date().toISOString()
  };

  usuarios.push(nuevoUsuario);

  // Guardar en localStorage
  guardarUsuarios();

  // Actualizar la interfaz
  mostrarUsuarios();
  actualizarEstadisticas();

  mostrarNotificacion('Usuario registrado correctamente', 'exito');

  // Limpiar formulario
  limpiarFormulario();
}

// Validar el formulario antes de enviar
function validarFormulario() {
  let esValido = true;

  // Validar nombre
  const nombre = document.getElementById('nombre').value.trim();
  const errorNombre = document.getElementById('errorNombre');
  if (nombre === '') {
    errorNombre.textContent = 'El nombre es obligatorio';
    esValido = false;
  } else if (nombre.length < 3) {
    errorNombre.textContent = 'El nombre debe tener al menos 3 caracteres';
    esValido = false;
  } else {
    errorNombre.textContent = '';
  }

  // Validar email
  const email = document.getElementById('email').value.trim();
  const errorEmail = document.getElementById('errorEmail');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === '') {
    errorEmail.textContent = 'El email es obligatorio';
    esValido = false;
  } else if (!emailRegex.test(email)) {
    errorEmail.textContent = 'Ingrese un email válido';
    esValido = false;
  } else if (emailExiste(email)) {
    errorEmail.textContent = 'Este email ya está registrado';
    esValido = false;
  } else {
    errorEmail.textContent = '';
  }
  const edad = document.getElementById('edad').value;
  const errorEdad = document.getElementById('errorEdad');
  if (edad === '') {
    errorEdad.textContent = 'La edad es obligatoria';
    esValido = false;
  } else if (parseInt(edad) < 18 || parseInt(edad) > 100) {
    errorEdad.textContent = 'La edad debe estar entre 18 y 100 años';
    esValido = false;
  } else {
    errorEdad.textContent = '';
  }

  // Validar teléfono
  const telefono = document.getElementById('telefono').value.trim();
  const errorTelefono = document.getElementById('errorTelefono');
  const telefonoRegex = /^[0-9]{10}$/;
  if (telefono === '') {
    errorTelefono.textContent = 'El teléfono es obligatorio';
    esValido = false;
  } else if (!telefonoRegex.test(telefono)) {
    errorTelefono.textContent = 'Ingrese un número de teléfono válido (10 dígitos)';
    esValido = false;
  } else {
    errorTelefono.textContent = '';
  }

  // Validar ciudad
  const ciudad = document.getElementById('ciudad').value;
  const errorCiudad = document.getElementById('errorCiudad');
  if (ciudad === '') {
    errorCiudad.textContent = 'Seleccione una ciudad';
    esValido = false;
  } else {
    errorCiudad.textContent = '';
  }

  // Validar intereses
  const interesesCheckboxes = document.querySelectorAll('input[name="intereses"]:checked');
  const errorIntereses = document.getElementById('errorIntereses');
  if (interesesCheckboxes.length === 0) {
    errorIntereses.textContent = 'Seleccione al menos un interés';
    esValido = false;
  } else {
    errorIntereses.textContent = '';
  }

  // Validar términos
  const terminos = document.getElementById('terminos').checked;
  const errorTerminos = document.getElementById('errorTerminos');
  if (!terminos) {
    errorTerminos.textContent = 'Debe aceptar los términos y condiciones';
    esValido = false;
  } else {
    errorTerminos.textContent = '';
  }

  return esValido;
}

// Verificar si un email ya existe
function emailExiste(email) {
  return usuarios.some(usuario => usuario.email === email);
}

// Generar ID único para cada usuario
function generarId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Limpiar el formulario
function limpiarFormulario() {
  formulario.reset();

  // Limpiar mensajes de error
  const errores = document.querySelectorAll('.error');
  errores.forEach(error => error.textContent = '');
}

// Mostrar la lista de usuarios
function mostrarUsuarios(listaFiltrada = null) {
  const usuariosAMostrar = listaFiltrada || usuarios;

  // Mostrar mensaje si no hay usuarios
  if (usuariosAMostrar.length === 0) {
    mensajeVacio.style.display = 'block';
    listaUsuarios.innerHTML = '';
    return;
  }

  // Ocultar mensaje si hay usuarios
  mensajeVacio.style.display = 'none';

  // Crear la lista de usuarios
  let html = '';
  usuariosAMostrar.forEach(usuario => {
    const fechaFormateada = new Date(usuario.fechaRegistro).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    html += `
            <div class="usuario-card" data-id="${usuario.id}">
                <div class="usuario-info">
                    <h4>${usuario.nombre}</h4>
                    <p><strong>Email:</strong> ${usuario.email}</p>
                    <p><strong>Edad:</strong> ${usuario.edad} años</p>
                    <p><strong>Teléfono:</strong> ${usuario.telefono}</p>
                    <p><strong>Ciudad:</strong> ${capitalizarPrimeraLetra(usuario.ciudad)}</p>
                    <p><strong>Intereses:</strong> ${usuario.intereses.map(interes => capitalizarPrimeraLetra(interes)).join(', ')}</p>
                    <p><strong>Fecha de registro:</strong> ${fechaFormateada}</p>
                </div>
                <div class="usuario-acciones">
                    <button class="btn-eliminar" data-id="${usuario.id}">Eliminar</button>
                </div>
            </div>
        `;
  });

  listaUsuarios.innerHTML = html;

  // Agregar event listeners a los botones de eliminar
  const botonesEliminar = document.querySelectorAll('.btn-eliminar');
  botonesEliminar.forEach(boton => {
    boton.addEventListener('click', () => {
      const id = boton.getAttribute('data-id');
      confirmarEliminarUsuario(id);
    });
  });
}

// Capitalizar primera letra
function capitalizarPrimeraLetra(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Filtrar usuarios por nombre, email o ciudad
function filtrarUsuarios() {
  const textoBusqueda = buscarUsuario.value.toLowerCase().trim();
  const ciudadFiltro = filtrarCiudad.value;

  let usuariosFiltrados = usuarios;

  // Filtrar por texto de búsqueda
  if (textoBusqueda !== '') {
    usuariosFiltrados = usuariosFiltrados.filter(usuario =>
      usuario.nombre.toLowerCase().includes(textoBusqueda) ||
      usuario.email.toLowerCase().includes(textoBusqueda)
    );
  }

  // Filtrar por ciudad
  if (ciudadFiltro !== '') {
    usuariosFiltrados = usuariosFiltrados.filter(usuario =>
      usuario.ciudad === ciudadFiltro
    );
  }

  mostrarUsuarios(usuariosFiltrados);
}

// Confirmar eliminación de un usuario
function confirmarEliminarUsuario(id) {
  usuarioAEliminar = id;
  accionActual = 'eliminarUsuario';

  const usuario = usuarios.find(u => u.id === id);
  mensajeConfirmacion.textContent = `¿Estás seguro de que deseas eliminar a ${usuario.nombre}?`;

  abrirModal();
}

// Confirmar limpieza de la lista
function confirmarLimpiarLista() {
  if (usuarios.length === 0) {
    mostrarNotificacion('No hay usuarios para eliminar', 'error');
    return;
  }

  accionActual = 'limpiarLista';
  mensajeConfirmacion.textContent = '¿Estás seguro de que deseas eliminar todos los usuarios? Esta acción no se puede deshacer.';

  abrirModal();
}

// Abrir modal de confirmación
function abrirModal() {
  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('visible');
  }, 10);
}

// Cerrar modal de confirmación
function cerrarModal() {
  modal.classList.remove('visible');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

// Confirmar acción (eliminar usuario o limpiar lista)
function confirmarAccion() {
  if (accionActual === 'eliminarUsuario') {
    eliminarUsuario(usuarioAEliminar);
  } else if (accionActual === 'limpiarLista') {
    limpiarListaUsuarios();
  }

  cerrarModal();
}

// Eliminar un usuario
function eliminarUsuario(id) {
  const indice = usuarios.findIndex(usuario => usuario.id === id);
  if (indice !== -1) {
    const usuarioEliminado = usuarios[indice];
    usuarios.splice(indice, 1);

    guardarUsuarios();
    mostrarUsuarios();
    actualizarEstadisticas();

    mostrarNotificacion(`Usuario ${usuarioEliminado.nombre} eliminado correctamente`, 'exito');
  }
}

// Limpiar toda la lista de usuarios
function limpiarListaUsuarios() {
  usuarios = [];

  guardarUsuarios();
  mostrarUsuarios();
  actualizarEstadisticas();

  mostrarNotificacion('Lista de usuarios eliminada correctamente', 'exito');
}

// Exportar lista de usuarios a CSV
function exportarUsuarios() {
  if (usuarios.length === 0) {
    mostrarNotificacion('No hay usuarios para exportar', 'error');
    return;
  }

  // Crear cabeceras del CSV
  const cabeceras = ['Nombre', 'Email', 'Edad', 'Teléfono', 'Ciudad', 'Intereses', 'Fecha de Registro'];

  // Crear filas de datos
  const filas = usuarios.map(usuario => [
    usuario.nombre,
    usuario.email,
    usuario.edad,
    usuario.telefono,
    capitalizarPrimeraLetra(usuario.ciudad),
    usuario.intereses.map(interes => capitalizarPrimeraLetra(interes)).join('; '),
    new Date(usuario.fechaRegistro).toLocaleDateString('es-ES')
  ]);

  // Combinar cabeceras y filas
  const contenidoCSV = [
    cabeceras.join(','),
    ...filas.map(fila => fila.join(','))
  ].join('\n');

  // Crear blob y descargar
  const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const enlaceDescarga = document.createElement('a');
  enlaceDescarga.href = url;
  enlaceDescarga.setAttribute('download', 'usuarios_registrados.csv');
  enlaceDescarga.style.display = 'none';

  document.body.appendChild(enlaceDescarga);
  enlaceDescarga.click();
  document.body.removeChild(enlaceDescarga);

  mostrarNotificacion('Lista de usuarios exportada correctamente', 'exito');
}

// Actualizar estadísticas
function actualizarEstadisticas() {
  // Total de usuarios
  totalUsuarios.textContent = usuarios.length;

  // Edad promedio
  if (usuarios.length > 0) {
    const sumaEdades = usuarios.reduce((total, usuario) => total + usuario.edad, 0);
    const promedio = sumaEdades / usuarios.length;
    promedioEdad.textContent = promedio.toFixed(1);
  } else {
    promedioEdad.textContent = '0';
  }

  // Ciudad más popular
  if (usuarios.length > 0) {
    const contadorCiudades = {};
    usuarios.forEach(usuario => {
      contadorCiudades[usuario.ciudad] = (contadorCiudades[usuario.ciudad] || 0) + 1;
    });

    let ciudadMasPopular = Object.keys(contadorCiudades)[0];
    let maxConteo = contadorCiudades[ciudadMasPopular];

    for (const ciudad in contadorCiudades) {
      if (contadorCiudades[ciudad] > maxConteo) {
        ciudadMasPopular = ciudad;
        maxConteo = contadorCiudades[ciudad];
      }
    }

    ciudadPopular.textContent = capitalizarPrimeraLetra(ciudadMasPopular);
  } else {
    ciudadPopular.textContent = '-';
  }
}

// Guardar usuarios en localStorage
function guardarUsuarios() {
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

// Cargar usuarios desde localStorage
function cargarUsuariosGuardados() {
  const usuariosGuardados = localStorage.getItem('usuarios');
  if (usuariosGuardados) {
    usuarios = JSON.parse(usuariosGuardados);
    mostrarUsuarios();
  }
}

// Mostrar notificación
function mostrarNotificacion(mensaje, tipo) {
  mensajeNotificacion.textContent = mensaje;
  notificacion.className = `notificacion ${tipo}`;
  notificacion.classList.add('visible');

  // Ocultar notificación después de 3 segundos
  setTimeout(() => {
    notificacion.classList.remove('visible');
  }, 3000);
}
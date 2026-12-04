const fotoPerfil = document.getElementById('foto-perfil');
const avatarBarra = document.getElementById('avatar-barra');
const inputFoto = document.getElementById('input-foto');

const guardado = JSON.parse(localStorage.getItem('usuario') || 'null');

function obtenerHistorialUsuario(datos) {
    if (!datos) return [];
    if (Array.isArray(datos.historial)) return datos.historial;
    if (Array.isArray(datos.lecciones)) return datos.lecciones;
    return [];
}

function renderizarProgreso(datos) {
    const historial = obtenerHistorialUsuario(datos);
    const totalLecciones = historial.length > 0
        ? historial.length
        : Number(datos?.total_lecciones ?? datos?.leccionesHechas ?? 0);

    const puntos = historial.length > 0
        ? historial.reduce((sum, item) => sum + Number(item.puntos ?? item.calificacion_sobre_100 ?? 0), 0)
        : Number(datos?.puntos_totales ?? 0);

    const nivelBase = totalLecciones === 0
        ? 'A1'
        : (datos?.codigo_nivel_actual || datos?.nivel || datos?.nivel_actual || 'A1');

    const elNivelTexto = document.getElementById('nivel-perfil');
    const elCirculo = document.getElementById('circulo-nivel');
    const elMensajeNivel = document.getElementById('mensaje-nivel');
    const elBarra = document.getElementById('barra-progreso');
    const elDetalleProgreso = document.getElementById('detalle-progreso');
    const elSobreMi = document.getElementById('sobre-mi-contenido');
    const elHistorial = document.getElementById('historial-lista');

    if (elNivelTexto) {
        elNivelTexto.textContent = datos?.nombre_nivel && totalLecciones > 0
            ? `${nivelBase} - ${datos.nombre_nivel}`
            : nivelBase;
    }
    if (elCirculo) elCirculo.textContent = nivelBase;

    if (totalLecciones === 0) {
        if (elMensajeNivel) elMensajeNivel.textContent = 'Empieza a aprender para descubrir';
        if (elBarra) elBarra.style.width = '0%';
        if (elDetalleProgreso) elDetalleProgreso.textContent = 'Sin puntaje aún';
        if (elSobreMi) {
            elSobreMi.innerHTML = '<p class="notetext">Empieza a aprender para descubrir</p>';
        }
        if (elHistorial) {
            elHistorial.innerHTML = '<p class="notetext">Empieza a aprender para descubrir</p>';
        }
        return;
    }

    const porcentaje = Math.min(100, totalLecciones * 20);
    if (elMensajeNivel) elMensajeNivel.textContent = '¡Sigue así, vas bien!';
    if (elBarra) elBarra.style.width = `${porcentaje}%`;
    if (elDetalleProgreso) elDetalleProgreso.textContent = `${porcentaje}% de avance • ${puntos} pts`;

    const ultimaLeccion = historial.length > 0
        ? (historial[historial.length - 1].titulo || historial[historial.length - 1].modulo || 'Listening')
        : 'Listening';

    if (elSobreMi) {
        elSobreMi.innerHTML = `
            <p class="notetext"><strong>Lecciones hechas:</strong> ${totalLecciones}</p>
            <p class="notetext"><strong>Puntos:</strong> ${puntos} pts</p>
            <p class="notetext"><strong>Último acceso:</strong> Hoy</p>
            <p class="notetext"><strong>Lección reciente:</strong> ${ultimaLeccion}</p>
        `;
    }

    if (elHistorial) {
        if (historial.length > 0) {
            elHistorial.innerHTML = historial.map(item => {
                const titulo = item.titulo || item.id_historia || 'Lección';
                const pts = item.puntos ?? item.calificacion_sobre_100 ?? 0;
                return `<div class="leccion hecha"><span>✅ ${titulo}</span><strong>${pts} pts</strong></div>`;
            }).join('');
        } else {
            elHistorial.innerHTML = `<div class="leccion hecha"><span>✅ Lecciones completadas</span><strong>${puntos} pts</strong></div>`;
        }
    }
}

function actualizarVistaUsuario(datos) {
    if (!datos) return;

    const fotoActual = datos.foto_perfil || datos.foto;
    const nombreUsuario = datos.usuario || datos.username;

    if (fotoActual) {
        if (fotoPerfil) fotoPerfil.src = fotoActual;
        if (avatarBarra) avatarBarra.src = fotoActual;
    }

    if (nombreUsuario) {
        const elNombre = document.getElementById('nombre-perfil');
        const elUsuario = document.getElementById('usuario-perfil');
        const elBarra = document.getElementById('username-barra');

        if (elNombre) elNombre.textContent = nombreUsuario;
        if (elUsuario) elUsuario.textContent = nombreUsuario;
        if (elBarra) elBarra.textContent = nombreUsuario;
    }

    if (datos.correo) {
        const elCorreo = document.getElementById('correo-perfil');
        if (elCorreo) elCorreo.textContent = datos.correo;
    }

    renderizarProgreso(datos);
}

if (fotoPerfil) {
    fotoPerfil.addEventListener('error', function () {
        this.src = 'till.jpeg';
    });
}
if (avatarBarra) {
    avatarBarra.addEventListener('error', function () {
        this.src = 'till.jpeg';
    });
}

actualizarVistaUsuario(guardado);

if (guardado && guardado.id_usuario) {
    fetch(`api.php?accion=perfil&id_usuario=${guardado.id_usuario}`)
        .then(res => res.json())
        .then(data => {
            if (data.ok && data.usuario) {
                const u = data.usuario;
                const actualizado = {
                    ...guardado,
                    id_usuario: u.id_usuario,
                    username: u.username,
                    correo: u.correo,
                    foto: u.foto_perfil || guardado.foto || 'till.jpeg',
                    foto_perfil: u.foto_perfil || guardado.foto_perfil || 'till.jpeg',
                    nivel: u.codigo_nivel_actual || guardado.nivel || 'A1',
                    codigo_nivel_actual: u.codigo_nivel_actual,
                    nombre_nivel: u.nombre_nivel,
                    puntos_totales: u.puntos_totales ?? 0,
                    total_lecciones: u.total_lecciones ?? 0,
                    leccionesHechas: u.total_lecciones ?? 0,
                    historial: Array.isArray(u.historial) ? u.historial : (guardado.historial || [])
                };
                localStorage.setItem('usuario', JSON.stringify(actualizado));
                actualizarVistaUsuario(actualizado);
            }
        })
        .catch(() => {});
}

if (inputFoto) {
    inputFoto.addEventListener('change', async function () {
        if (!this.files || !this.files[0]) return;

        const archivo = this.files[0];
        const nombreArchivo = archivo.name;

        const lector = new FileReader();
        lector.onload = e => {
            if (fotoPerfil) fotoPerfil.src = e.target.result;
            if (avatarBarra) avatarBarra.src = e.target.result;
        };
        lector.readAsDataURL(archivo);

        const actual = JSON.parse(localStorage.getItem('usuario') || 'null');
        if (!actual || !actual.id_usuario) {
            if (actual) {
                actual.foto = nombreArchivo;
                actual.foto_perfil = nombreArchivo;
                localStorage.setItem('usuario', JSON.stringify(actual));
            }
            return;
        }

        try {
            const res = await fetch('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accion: 'actualizar_foto',
                    id_usuario: actual.id_usuario,
                    foto_perfil: nombreArchivo
                })
            });
            const data = await res.json();

            if (res.ok && data.ok) {
                const fotoFinal = data.foto_perfil || nombreArchivo;
                if (fotoPerfil) fotoPerfil.src = fotoFinal;
                if (avatarBarra) avatarBarra.src = fotoFinal;

                localStorage.setItem('usuario', JSON.stringify({
                    ...actual,
                    foto: fotoFinal,
                    foto_perfil: fotoFinal
                }));
            } else {
                console.warn('No se pudo guardar la foto en MySQL:', data.error);
            }
        } catch (err) {
            console.error('Error al actualizar foto de perfil:', err);
        }
    });
}

function cerrarSesionUsuario() {
    localStorage.removeItem('usuario');
}

const btnSalir = document.getElementById('btn-salir');
if (btnSalir) {
    btnSalir.addEventListener('click', cerrarSesionUsuario);
}

const btnCerrarSesion = document.getElementById('btn-cerrar-seccion');
if (btnCerrarSesion) {
    btnCerrarSesion.addEventListener('click', cerrarSesionUsuario);
}
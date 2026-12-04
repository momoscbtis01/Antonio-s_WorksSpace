let nivelSeleccionado = 'A1';
let nombreNivelActual = 'Beginner';

const niveles = {
    'A1': { desc: 'Write 3-5 simple sentences about yourself. Use: I am, I like, I have.', meta: 30 },
    'A2': { desc: 'Write about your past weekend. Use past simple: I went, I saw, I ate.', meta: 50 },
    'B1': { desc: 'Write an opinion paragraph. Give your opinion + 2 reasons + example.', meta: 80 },
    'B2': { desc: 'Write an essay with connectors: however, although, therefore. Give pros and cons.', meta: 120 },
    'C1': { desc: 'Write a structured essay, report, or formal letter. Use cohesive devices, precise vocabulary, and complex clauses.', meta: 220 },
    'C2': { desc: 'Write a critical, nuanced argument. Address counterarguments, maintain register consistency, and use idiomatic or exact phrasing naturally.', meta: 260 }
};

const ideasPorNivel = {
    'A1': ['Describe your bedroom.', 'Write about your favorite food.', 'Introduce your best friend.'],
    'A2': ['What did you do last Sunday?', 'Describe your favorite movie.', 'Write about your plans for next weekend.'],
    'B1': ['Is social media good or bad for students?', 'Describe a problem you solved recently.', 'Why is learning English important for you?'],
    'B2': ['Should public transport be free in big cities?', 'Compare working from home vs. working in an office.', 'How has technology changed education?'],
    'C1': [
        'Evaluate whether generative AI helps or hinders skill development in entry-level jobs.',
        'Write a formal report recommending practical ways your school or workplace can cut energy waste.',
        'Discuss whether rapid economic growth can be reconciled with long-term environmental sustainability.'
    ],
    'C2': [
        'Examine the ethical trade-offs of gene editing when therapeutic goals blur into human enhancement.',
        'Write a critical essay on whether algorithmic curation narrows cultural taste despite endless choice.',
        'Explore how shifting linguistic norms shape—and sometimes constrain—cultural identity across generations.'
    ]
};

function cambiarNivel(nivel, nombre) {
    nivelSeleccionado = nivel;
    nombreNivelActual = nombre;
    const elNivel = document.getElementById('nivel-actual');
    const elMeta = document.getElementById('meta-palabras');
    const elDesc = document.getElementById('descripcion-nivel');
    const elIdea = document.getElementById('idea-rapida');
    const elBox = document.getElementById('calificacion-box');

    if (elNivel) elNivel.textContent = nivel + ' - ' + nombre;
    if (elMeta) elMeta.textContent = niveles[nivel].meta;
    if (elDesc) elDesc.textContent = niveles[nivel].desc;
    if (elIdea) elIdea.textContent = "";
    if (elBox) elBox.style.display = "none";
}

function generarIdeaRapida() {
    const lista = ideasPorNivel[nivelSeleccionado];
    const aleatoria = lista[Math.floor(Math.random() * lista.length)];
    const elIdea = document.getElementById('idea-rapida');
    if (elIdea) elIdea.textContent = "💡 Prompt: " + aleatoria;
}

function usarTema(tema) {
    const textarea = document.getElementById('texto-writing');
    const elTema = document.getElementById('tema-actual');
    if (elTema) elTema.textContent = tema.split(':')[0];
    if (textarea) {
        textarea.value = tema + " ";
        textarea.focus();
    }
    actualizarContador();
}

function obtenerConteoPalabras() {
    const textarea = document.getElementById('texto-writing');
    if (!textarea) return 0;
    const texto = textarea.value.trim();
    return texto === "" ? 0 : texto.split(/\s+/).length;
}

function obtenerConteoOraciones(texto) {
    return texto === "" ? 0 : texto.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
}

function actualizarContador() {
    const textarea = document.getElementById('texto-writing');
    if (!textarea) return;
    const texto = textarea.value.trim();
    const palabras = obtenerConteoPalabras();
    const oraciones = obtenerConteoOraciones(texto);

    const elPalabras = document.getElementById('contador');
    const elOraciones = document.getElementById('contador-oraciones');
    const elCaracteres = document.getElementById('contador-caracteres');

    if (elPalabras) elPalabras.textContent = palabras;
    if (elOraciones) elOraciones.textContent = oraciones;
    if (elCaracteres) elCaracteres.textContent = textarea.value.length;
}

function limpiarTexto() {
    const textarea = document.getElementById('texto-writing');
    if (!textarea) return;
    textarea.value = "";
    actualizarContador();
    const elRes = document.getElementById('resultado');
    const elBox = document.getElementById('calificacion-box');
    if (elRes) elRes.textContent = "";
    if (elBox) elBox.style.display = "none";
}

function revisarTexto() {
    const textarea = document.getElementById('texto-writing');
    if (!textarea) return;
    const texto = textarea.value.trim();
    const palabras = obtenerConteoPalabras();
    const resultado = document.getElementById('resultado');
    if (!resultado) return;

    if (palabras < 5) {
        resultado.textContent = "Try to write a little more! You can do it.";
        resultado.style.color = "#C97A7A";
        return;
    }

    const consejos = [];
    if (texto[0] !== texto[0].toUpperCase()) {
        consejos.push("start with a capital letter");
    }
    if (!/[.!?]$/.test(texto)) {
        consejos.push("end with a period (.)");
    }

    resultado.textContent = "Quick check (" + palabras + " words): " + (consejos.length ? "Remember to " + consejos.join(" and ") + "." : "Capitalization and ending punctuation look good!");
    resultado.style.color = "#9E4E4E";
}

async function guardarProgresoWritingEnMongo({ palabras, meta, calificacion, textoEnviado }) {
    let guardado = null;
    try {
        guardado = JSON.parse(localStorage.getItem("usuario") || "null");
    } catch (e) {
        guardado = null;
    }

    const nombreUsuario = guardado?.usuario || guardado?.username;
    if (!nombreUsuario) return;

    const temaEl = document.getElementById('tema-actual');
    const temaActual = temaEl ? temaEl.textContent.trim() : "";

    try {
        const res = await fetch("/api/progreso", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuario: nombreUsuario,
                leccion_id: "writing_" + nivelSeleccionado,
                modulo: "writing",
                nivel: nivelSeleccionado,
                titulo: "Writing " + nivelSeleccionado + " - " + nombreNivelActual,
                puntaje: calificacion,
                completada: true,
                detalle: {
                    nivel_nombre: nombreNivelActual,
                    tema: temaActual,
                    palabras: palabras,
                    oraciones: obtenerConteoOraciones(textoEnviado.trim()),
                    caracteres: textoEnviado.length,
                    meta_palabras: meta,
                    cumplio_meta: palabras >= meta,
                    texto: textoEnviado
                }
            })
        });

        const data = await res.json();
        if (res.ok && data.ok) {
            localStorage.setItem("usuario", JSON.stringify({
                ...guardado,
                puntos_totales: data.puntos_totales,
                lecciones: data.lecciones,
                leccionesHechas: Array.isArray(data.lecciones)
                    ? data.lecciones.length
                    : ((guardado.leccionesHechas || 0) + 1)
            }));
        }
    } catch (err) {
        console.warn("No se pudo guardar el progreso de Writing en MongoDB:", err);
    }
}

async function enviarWriting(event) {
    event.preventDefault();
    const textarea = document.getElementById('texto-writing');
    if (!textarea) return;
    const textoEnviado = textarea.value;
    const palabras = obtenerConteoPalabras();
    const meta = niveles[nivelSeleccionado].meta;
    const box = document.getElementById('calificacion-box');

    if (palabras === 0) {
        alert("Please write something before submitting!");
        return;
    }

    const proporcion = palabras / meta;
    const calificacion = Math.round(Math.min(100, proporcion * 100));

    let mensaje = "";
    if (calificacion >= 100) {
        mensaje = "Excellent! You met or exceeded the target word count for " + nivelSeleccionado + ".";
    } else if (calificacion >= 75) {
        mensaje = "Very good effort! You are close to the recommended length for " + nivelSeleccionado + ". Adding a bit more detail could raise your score.";
    } else if (calificacion >= 40) {
        mensaje = "Good start, but it is still short for a " + nivelSeleccionado + " text. Try expanding your ideas with examples or reasons.";
    } else {
        mensaje = "Too short for " + nivelSeleccionado + " (target: ~" + meta + " words). Keep developing your ideas!";
    }

    const elEvalNivel = document.getElementById('eval-nivel');
    const elEvalPalabras = document.getElementById('eval-palabras');
    const elEvalNota = document.getElementById('eval-nota');
    const elEvalMensaje = document.getElementById('eval-mensaje');

    if (elEvalNivel) elEvalNivel.textContent = nivelSeleccionado + " - " + nombreNivelActual;
    if (elEvalPalabras) elEvalPalabras.textContent = palabras + " / " + meta + " words";
    if (elEvalNota) elEvalNota.textContent = calificacion + " / 100";
    if (elEvalMensaje) elEvalMensaje.textContent = mensaje;
    if (box) box.style.display = "block";

    await guardarProgresoWritingEnMongo({ palabras, meta, calificacion, textoEnviado });
}

let tiempoRestante = 300;
let intervaloTimer = null;

function iniciarTimer() {
    if (intervaloTimer) return;
    intervaloTimer = setInterval(() => {
        if (tiempoRestante <= 0) {
            clearInterval(intervaloTimer);
            intervaloTimer = null;
            const elTimer = document.getElementById('timer');
            if (elTimer) elTimer.textContent = "00:00";
            alert("Time's up! Great writing session.");
            return;
        }
        tiempoRestante--;
        const min = String(Math.floor(tiempoRestante / 60)).padStart(2, '0');
        const seg = String(tiempoRestante % 60).padStart(2, '0');
        const elTimer = document.getElementById('timer');
        if (elTimer) elTimer.textContent = min + ":" + seg;
    }, 1000);
}

function reiniciarTimer() {
    clearInterval(intervaloTimer);
    intervaloTimer = null;
    tiempoRestante = 300;
    const elTimer = document.getElementById('timer');
    if (elTimer) elTimer.textContent = "05:00";
}

document.addEventListener("DOMContentLoaded", function () {
    const layoutEl = document.getElementById("layoutWriting") || document.querySelector(".layout");
    const toggleBtn = document.getElementById("btnToggleMenu");
    const textarea = document.getElementById('texto-writing');

    if (toggleBtn && layoutEl) {
        toggleBtn.addEventListener("click", function () {
            const oculto = layoutEl.classList.toggle("menu-oculto");
            toggleBtn.setAttribute("aria-expanded", String(!oculto));
            toggleBtn.textContent = oculto ? "☰ Mostrar menú" : "☰ Ocultar menú";
        });
    }

    if (textarea) {
        textarea.addEventListener('input', actualizarContador);
    }

    const imgAvatar = document.getElementById("avatar-home");
    const txtUsername = document.getElementById("username-home");
    const guardado = JSON.parse(localStorage.getItem("usuario") || "null");

    if (guardado) {
        if (guardado.username && txtUsername) {
            txtUsername.textContent = guardado.username;
        }
        if (guardado.foto && imgAvatar) {
            imgAvatar.src = guardado.foto;
        }
    }

    if (guardado && guardado.id_usuario) {
        fetch(`api.php?accion=perfil&id_usuario=${guardado.id_usuario}`)
            .then(res => res.json())
            .then(data => {
                if (data.ok && data.usuario) {
                    if (data.usuario.username && txtUsername) {
                        txtUsername.textContent = data.usuario.username;
                    }
                    if (data.usuario.foto_perfil && imgAvatar) {
                        imgAvatar.src = data.usuario.foto_perfil;
                    }
                    localStorage.setItem("usuario", JSON.stringify({
                        ...guardado,
                        username: data.usuario.username,
                        foto: data.usuario.foto_perfil,
                        nivel: data.usuario.codigo_nivel_actual
                    }));
                }
            })
            .catch(() => {});
    }

    if (imgAvatar) {
        imgAvatar.addEventListener("error", function () {
            this.src = "till.jpeg";
        });
    }
});
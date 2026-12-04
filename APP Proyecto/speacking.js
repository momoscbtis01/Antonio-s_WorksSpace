const contenidoPorNivel = {
    A1: [
        "I drink water every morning.",
        "She has a red apple.",
        "Today I feel very happy.",
        "Good morning! How are you today?",
        "I like to read books at night."
    ],
    A2: [
        "Yesterday I went to the park with my friends.",
        "I usually have eggs and toast for breakfast.",
        "The weather is cold and windy this afternoon.",
        "Excuse me, where is the library near here?",
        "She usually arrives early to school on Mondays."
    ],
    B1: [
        "Protecting the environment is important for all of us.",
        "Reading every day helps you build new knowledge.",
        "Finishing that project was a big achievement for the team.",
        "Although it was raining heavily, we still went out for a walk.",
        "Technology has changed our daily lives in many ways."
    ],
    B2: [
        "Before signing the contract, make sure you review every clause thoroughly.",
        "Becoming a successful entrepreneur requires patience, adaptability, and risk management.",
        "Every decision carries a consequence, even when the outcome is not immediate.",
        "Despite the obstacles they faced along the way, they succeeded in launching the app.",
        "It is essential to analyze every detail before drawing a definitive conclusion."
    ],
    C1: [
        "What we are witnessing is a complex social phenomenon rather than a temporary trend.",
        "Conscientious leaders listen carefully before making decisions that affect the whole team.",
        "The shift toward remote work happened at an unprecedented pace across industries.",
        "Her eloquence and calm delivery impressed the audience from the very first minute.",
        "Sustainable policies require long-term commitment rather than short-lived publicity."
    ],
    C2: [
        "Every culture has its own idiosyncrasies that outsiders often misinterpret at first glance.",
        "The film’s power comes from the sharp juxtaposition of quiet moments and sudden tension.",
        "Digital screens have become so ubiquitous that we barely notice how often we check them.",
        "Notwithstanding the complexities involved, the team managed to deliver on schedule.",
        "For many critics, that piece remains the quintessential manifestation of modern art."
    ],
    C3: [
        "Relying on outdated rules in a fast-moving field can quickly feel anachronistic.",
        "Using overly sesquipedalian language rarely makes an argument stronger; clarity usually wins.",
        "Trying to force simple answers onto deep incomprehensibilities often misses the real issue.",
        "Over time, epistemological paradigms inevitably shift as new evidence challenges old assumptions.",
        "Ignoring contradictory data while chasing validation ends up exacerbating cognitive dissonance."
    ]
};

let nivelActual = "A1";
let indiceActual = 0;

const layoutSpeaking = document.getElementById("layoutSpeaking");
const btnToggleMenu = document.getElementById("btnToggleMenu");
const nivelSelect = document.getElementById("nivelSelect");
const fraseTexto = document.getElementById("fraseTexto");
const progresoTexto = document.getElementById("progresoTexto");
const resultadoBox = document.getElementById("resultadoBox");
const btnPermiso = document.getElementById("btnPermiso");
const zonaPermiso = document.getElementById("zonaPermiso");
const btnHablar = document.getElementById("btnHablar");
const btnSiguiente = document.getElementById("btnSiguiente");
const btnEscuchar = document.getElementById("btnEscuchar");

if (btnToggleMenu && layoutSpeaking) {
    btnToggleMenu.addEventListener("click", () => {
        const oculto = layoutSpeaking.classList.toggle("menu-oculto");
        btnToggleMenu.setAttribute("aria-expanded", String(!oculto));
        btnToggleMenu.textContent = oculto ? "☰ Mostrar menú" : "☰ Ocultar menú";
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const sesion = JSON.parse(localStorage.getItem("usuario") || "null");
    const nombreUsuario = sesion?.usuario || sesion?.username || "User0001";
    const avatarUsuario = sesion?.foto_perfil || sesion?.foto || "till.jpeg";

    const imgAvatar = document.querySelector(".avatar img") || document.getElementById("avatar-home");
    const txtUsername = document.querySelector(".avatar .username") || document.getElementById("username-home");

    if (txtUsername) txtUsername.textContent = nombreUsuario;
    if (imgAvatar) {
        imgAvatar.src = avatarUsuario;
        imgAvatar.addEventListener("error", function () {
            this.src = "till.jpeg";
        });
    }

    if (sesion && sesion.id_usuario) {
        fetch(`api.php?accion=perfil&id_usuario=${sesion.id_usuario}`)
            .then(res => res.json())
            .then(data => {
                if (data.ok && data.usuario) {
                    if (txtUsername && data.usuario.username) {
                        txtUsername.textContent = data.usuario.username;
                    }
                    if (imgAvatar && data.usuario.foto_perfil) {
                        imgAvatar.src = data.usuario.foto_perfil;
                    }
                    localStorage.setItem("usuario", JSON.stringify({
                        ...sesion,
                        username: data.usuario.username,
                        foto: data.usuario.foto_perfil,
                        nivel: data.usuario.codigo_nivel_actual
                    }));
                }
            })
            .catch(() => {});
    }

    if (nivelSelect && contenidoPorNivel[nivelSelect.value]) {
        nivelActual = nivelSelect.value;
    }
    actualizarPantalla();
});

if (btnPermiso) {
    btnPermiso.addEventListener("click", async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());

            if (btnHablar) btnHablar.disabled = false;
            if (zonaPermiso) zonaPermiso.style.display = "none";
            if (resultadoBox) {
                resultadoBox.innerHTML = `<span class="correcto">Micrófono listo. Presiona "Listen" y luego "Speak".</span>`;
            }
        } catch (error) {
            if (resultadoBox) {
                resultadoBox.innerHTML = `<span class="incorrecto">Permiso denegado. Activa el micrófono en la barra de tu navegador.</span>`;
            }
        }
    });
}

if (nivelSelect) {
    nivelSelect.addEventListener("change", (e) => {
        nivelActual = e.target.value;
        indiceActual = 0;
        actualizarPantalla();
    });
}

if (btnSiguiente) {
    btnSiguiente.addEventListener("click", () => {
        const lista = contenidoPorNivel[nivelActual] || contenidoPorNivel.A1;
        indiceActual = (indiceActual + 1) % lista.length;
        actualizarPantalla();
    });
}

function actualizarPantalla() {
    const lista = contenidoPorNivel[nivelActual] || contenidoPorNivel.A1;
    if (!fraseTexto || !progresoTexto) return;

    fraseTexto.textContent = lista[indiceActual];
    progresoTexto.textContent = `Ejercicio ${indiceActual + 1} de ${lista.length}`;

    if (btnHablar && !btnHablar.disabled && resultadoBox) {
        resultadoBox.innerHTML = `Presiona <strong>Listen</strong> para escuchar y luego <strong>Speak</strong> para repetir.`;
    }
}

function establecerEstadoHablando(hablando) {
    if (btnEscuchar) {
        btnEscuchar.disabled = hablando;
        btnEscuchar.classList.toggle("bloqueado", hablando);
    }
    if (btnHablar) {
        btnHablar.disabled = hablando;
    }
}

if (btnEscuchar) {
    btnEscuchar.addEventListener("click", () => {
        if (btnEscuchar.disabled) return;
        if (!("speechSynthesis" in window)) {
            if (resultadoBox) {
                resultadoBox.innerHTML = `<span class="incorrecto">Tu navegador no soporta síntesis de voz.</span>`;
            }
            return;
        }

        window.speechSynthesis.cancel();
        const texto = fraseTexto ? fraseTexto.textContent : "";
        if (!texto) return;

        const mensaje = new SpeechSynthesisUtterance(texto);
        mensaje.lang = "en-US";
        mensaje.rate = 0.9;

        const voces = window.speechSynthesis.getVoices();
        const vozIngles = voces.find(v => v.lang.toLowerCase().startsWith("en"));
        if (vozIngles) mensaje.voice = vozIngles;

        window.speechSynthesis.speak(mensaje);
    });
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && btnHablar) {
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    btnHablar.addEventListener("click", () => {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
        establecerEstadoHablando(true);

        if (resultadoBox) {
            resultadoBox.innerHTML = "<em>Listening... repite la frase o texto ahora (Listen bloqueado).</em>";
        }
        try {
            recognition.start();
        } catch (e) {
            recognition.stop();
            setTimeout(() => recognition.start(), 150);
        }
    });

    recognition.onresult = (event) => {
        const transcripcion = event.results[0][0].transcript;
        establecerEstadoHablando(false);
        compararPronunciacion(transcripcion);
    };

    recognition.onerror = (event) => {
        establecerEstadoHablando(false);
        if (resultadoBox) {
            resultadoBox.innerHTML = `<span class="incorrecto">No se escuchó bien (${event.error}). Inténtalo de nuevo.</span>`;
        }
    };

    recognition.onend = () => {
        establecerEstadoHablando(false);
    };
} else if (btnPermiso && resultadoBox) {
    btnPermiso.disabled = true;
    resultadoBox.innerHTML = `<span class="incorrecto">Tu navegador no soporta reconocimiento de voz (usa Chrome o Edge).</span>`;
}

function limpiarTexto(str) {
    return str
        .toLowerCase()
        .replace(/[’']/g, "'")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function calcularPorcentajeCoincidencia(objetivo, dicho) {
    const palabrasObjetivo = limpiarTexto(objetivo).split(" ").filter(Boolean);
    const setDicho = new Set(limpiarTexto(dicho).split(" ").filter(Boolean));
    if (palabrasObjetivo.length === 0) return 0;

    let coincidencias = 0;
    for (const palabra of palabrasObjetivo) {
        if (setDicho.has(palabra)) coincidencias++;
    }
    return Math.round((coincidencias / palabrasObjetivo.length) * 100);
}

async function guardarProgresoSpeakingEnPHP({ fraseObjetivo, loQueDijo, esCorrecta, porcentaje }) {
    const guardado = JSON.parse(localStorage.getItem("usuario") || "null");
    if (!guardado || !guardado.id_usuario) return;

    const ejercicioNum = indiceActual + 1;
    const calificacion = esCorrecta ? porcentaje : Math.min(porcentaje, 50);

    try {
        const res = await fetch("api.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                accion: "guardar_speaking",
                id_usuario: guardado.id_usuario,
                codigo_nivel: nivelActual,
                numero_ejercicio: ejercicioNum,
                frase_objetivo: fraseObjetivo,
                transcripcion_usuario: loQueDijo,
                es_correcta: esCorrecta ? 1 : 0,
                calificacion_sobre_100: calificacion
            })
        });

        const data = await res.json();
        if (res.ok && data.ok && esCorrecta) {
            localStorage.setItem("usuario", JSON.stringify({
                ...guardado,
                leccionesHechas: (guardado.leccionesHechas || 0) + 1
            }));
        }
    } catch (err) {
        console.warn("No se pudo guardar el progreso de Speaking en api.php:", err);
    }
}

async function compararPronunciacion(loQueDijoElUsuario) {
    const fraseObjetivo = fraseTexto ? fraseTexto.textContent : "";
    const porcentaje = calcularPorcentajeCoincidencia(fraseObjetivo, loQueDijoElUsuario);
    const esCorrecta = porcentaje >= 75;

    if (resultadoBox) {
        if (esCorrecta) {
            resultadoBox.innerHTML = `
                <span class="correcto">¡Excelente pronunciación! (${porcentaje}% de coincidencia)</span>
                <span>Dijiste: <em>"${loQueDijoElUsuario}"</em></span>
            `;
        } else {
            resultadoBox.innerHTML = `
                <span class="incorrecto">Inténtalo de nuevo (${porcentaje}% de coincidencia)</span>
                <span>Escuché: <em>"${loQueDijoElUsuario}"</em></span>
            `;
        }
    }

    await guardarProgresoSpeakingEnPHP({
        fraseObjetivo,
        loQueDijo: loQueDijoElUsuario,
        esCorrecta,
        porcentaje
    });
}
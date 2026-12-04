document.addEventListener("DOMContentLoaded", function () {
    const imgAvatar = document.getElementById("avatar-home") || document.querySelector(".avatar img");
    const txtUsername = document.getElementById("username-home") || document.querySelector(".avatar .username");
    const layoutReading = document.getElementById("layoutReading");
    const btnToggleMenu = document.getElementById("btnToggleMenu");
    const formularios = document.querySelectorAll(".quiz");

    if (btnToggleMenu) {
        btnToggleMenu.addEventListener("click", function () {
            let oculto = false;
            if (layoutReading) {
                oculto = layoutReading.classList.toggle("menu-oculto");
            } else {
                oculto = document.body.classList.toggle("menu-oculto");
            }
            btnToggleMenu.setAttribute("aria-expanded", String(!oculto));
            btnToggleMenu.textContent = oculto ? "☰ Mostrar menú" : "☰ Ocultar menú";
        });
    }

    const sesion = JSON.parse(localStorage.getItem("usuario") || "null");
    const nombreUsuario = (sesion && (sesion.usuario || sesion.username)) || "User0001";
    const avatarUsuario = (sesion && (sesion.foto_perfil || sesion.foto)) || "till.jpeg";

    if (txtUsername) {
        txtUsername.textContent = nombreUsuario;
    }
    if (imgAvatar) {
        imgAvatar.src = avatarUsuario;
        imgAvatar.addEventListener("error", function () {
            this.src = "till.jpeg";
        });
    }

    if (sesion && sesion.id_usuario) {
        fetch(`api.php?accion=perfil&id_usuario=${sesion.id_usuario}`)
            .then(function (res) { return res.json(); })
            .then(function (data) {
                if (data.ok && data.usuario) {
                    if (txtUsername && data.usuario.username) {
                        txtUsername.textContent = data.usuario.username;
                    }
                    if (imgAvatar && data.usuario.foto_perfil) {
                        imgAvatar.src = data.usuario.foto_perfil;
                    }
                    localStorage.setItem("usuario", JSON.stringify(Object.assign({}, sesion, {
                        username: data.usuario.username,
                        foto: data.usuario.foto_perfil,
                        nivel: data.usuario.codigo_nivel_actual
                    })));
                }
            })
            .catch(function () {});
    }

    async function guardarProgresoReadingEnPHP(nivelQuiz, correctas, totalPreguntas) {
        const guardado = JSON.parse(localStorage.getItem("usuario") || "null");
        if (!guardado || !guardado.id_usuario) return;

        const nivelNormalizado = nivelQuiz || "basico";

        try {
            const res = await fetch("api.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    accion: "guardar_reading",
                    id_usuario: guardado.id_usuario,
                    slug_nivel: nivelNormalizado,
                    aciertos: correctas,
                    total_preguntas: totalPreguntas
                })
            });

            const data = await res.json();
            if (res.ok && data.ok) {
                localStorage.setItem("usuario", JSON.stringify(Object.assign({}, guardado, {
                    leccionesHechas: (guardado.leccionesHechas || 0) + 1
                })));
            }
        } catch (err) {
            console.warn("No se pudo guardar el progreso de Reading en api.php:", err);
        }
    }

    formularios.forEach(function (formulario) {
        formulario.addEventListener("submit", async function (event) {
            event.preventDefault();

            const nivel = formulario.getAttribute("data-level") || "basico";
            let respuestas = [];

            if (nivel === "basico") {
                respuestas = ["b", "a", "c", "b", "a"];
            } else if (nivel === "medio") {
                respuestas = ["b", "c", "a", "b", "c"];
            } else if (nivel === "avanzado") {
                respuestas = ["b", "a", "c", "b", "c"];
            }

            let correctas = 0;

            for (let i = 0; i < respuestas.length; i++) {
                const seleccionada = formulario.querySelector(
                    `input[name="q${i + 1}"]:checked`
                );

                if (seleccionada !== null && seleccionada.value === respuestas[i]) {
                    correctas++;
                }
            }

            const resultado = formulario.querySelector(".resultado");
            if (resultado) {
                let textoResultado = `Your score: ${correctas} / ${respuestas.length}`;
                if (correctas === respuestas.length) {
                    textoResultado += " - Excellent!";
                } else if (correctas >= 3) {
                    textoResultado += " - Good job!";
                } else {
                    textoResultado += " - Keep practicing!";
                }
                resultado.textContent = textoResultado;
            }

            await guardarProgresoReadingEnPHP(nivel, correctas, respuestas.length);
        });
    });
});
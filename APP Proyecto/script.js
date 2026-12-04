document.addEventListener("DOMContentLoaded", function () {
    const imgAvatar = document.getElementById("avatar-home");
    const txtUsername = document.getElementById("username-home");
    const btn = document.getElementById("btnLeccion");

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

    if (!btn) return;

    btn.addEventListener("click", async function (e) {
        e.preventDefault();

        let nivel = prompt("What level do you want?\n\nType:\nA - for A1-A2\nB - for B1-B2\nC - for C1-C2");
        if (!nivel) return;

        nivel = nivel.trim().toUpperCase();
        if (nivel === "A") nivel = "A1-A2";
        if (nivel === "B") nivel = "B1-B2";
        if (nivel === "C") nivel = "C1-C2";

        if (!["A1-A2", "B1-B2", "C1-C2"].includes(nivel)) {
            alert("That level doesn't exist, please type only A, B or C");
            return;
        }

        localStorage.setItem("nivelAntonio", nivel);
        localStorage.setItem("leccionActualAntonio", JSON.stringify({
            leccion_id: "listening_1",
            modulo: "listening",
            nivel: nivel,
            titulo: "Listening 1"
        }));

        const actual = JSON.parse(localStorage.getItem("usuario") || "null");
        const nombreUsuario = actual?.usuario || actual?.username;

        if (nombreUsuario) {
            try {
                const res = await fetch("/api/progreso", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        usuario: nombreUsuario,
                        leccion_id: "listening_1",
                        modulo: "listening",
                        nivel: nivel,
                        titulo: "Listening 1",
                        puntaje: 0,
                        completada: false,
                        detalle: {
                            accion: "seleccion_nivel",
                            nivel_elegido: nivel
                        }
                    })
                });

                const data = await res.json();
                if (res.ok && data.ok) {
                    localStorage.setItem("usuario", JSON.stringify({
                        ...actual,
                        puntos_totales: data.puntos_totales,
                        lecciones: data.lecciones,
                        leccionesHechas: Array.isArray(data.lecciones) ? data.lecciones.length : (actual.leccionesHechas || 0)
                    }));
                }
            } catch (err) {
                console.warn("No se pudo registrar el inicio de Listening 1:", err);
            }
        }

        window.location.href = "LeccionA.html";
    });
});
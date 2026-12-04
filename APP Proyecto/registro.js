document.addEventListener("DOMContentLoaded", function () {
    const tabLogin = document.getElementById("tab-login");
    const tabRegistro = document.getElementById("tab-registro");
    const vistaLogin = document.getElementById("vista-login");
    const vistaRegistro = document.getElementById("vista-registro");

    const formLogin = document.getElementById("form-login");
    const formRegistro = document.getElementById("form-registro");

    const errorLogin = document.getElementById("error-login");
    const errorMsg = document.getElementById("error-msg");

    const inputFoto = document.getElementById("input-foto");
    const nombreFoto = document.getElementById("nombre-foto");
    const previewAntonio = document.getElementById("preview-antonio");
    const fotoInicial = previewAntonio ? previewAntonio.getAttribute("src") : "Antonio pancita arriba.jpeg";

    function cambiarPestana(modo) {
        const esRegistro = modo === "registro";

        if (vistaRegistro) vistaRegistro.style.display = esRegistro ? "block" : "none";
        if (vistaLogin) vistaLogin.style.display = esRegistro ? "none" : "block";

        if (tabRegistro) {
            tabRegistro.classList.toggle("active", esRegistro);
            tabRegistro.setAttribute("aria-selected", esRegistro ? "true" : "false");
        }
        if (tabLogin) {
            tabLogin.classList.toggle("active", !esRegistro);
            tabLogin.setAttribute("aria-selected", !esRegistro ? "true" : "false");
        }

        if (errorLogin) errorLogin.textContent = "";
        if (errorMsg) errorMsg.textContent = "";
    }

    if (tabLogin) {
        tabLogin.addEventListener("click", function () {
            cambiarPestana("login");
        });
    }

    if (tabRegistro) {
        tabRegistro.addEventListener("click", function () {
            cambiarPestana("registro");
        });
    }

    if (inputFoto) {
        inputFoto.addEventListener("change", function () {
            if (this.files && this.files[0]) {
                const archivo = this.files[0];
                if (nombreFoto) nombreFoto.textContent = archivo.name;

                const lector = new FileReader();
                lector.onload = function (e) {
                    if (previewAntonio && e.target && e.target.result) {
                        previewAntonio.src = e.target.result;
                    }
                };
                lector.readAsDataURL(archivo);
            } else {
                if (nombreFoto) nombreFoto.textContent = "Ningún archivo seleccionado";
                if (previewAntonio && fotoInicial) previewAntonio.src = fotoInicial;
            }
        });
    }

    if (formLogin) {
        const btnSubmitLogin = formLogin.querySelector('button[type="submit"]');

        formLogin.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (errorLogin) errorLogin.textContent = "";

            const usuario = document.getElementById("correo-login")
                ? document.getElementById("correo-login").value.trim()
                : "";
            const password = document.getElementById("password-login")
                ? document.getElementById("password-login").value
                : "";

            if (!usuario || !password) {
                if (errorLogin) errorLogin.textContent = "Por favor completa todos los campos";
                return;
            }

            if (btnSubmitLogin) btnSubmitLogin.disabled = true;

            try {
                const res = await fetch("api.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        accion: "login",
                        usuario: usuario,
                        password: password
                    })
                });

                const data = await res.json();

                if (res.ok && data.ok && data.usuario) {
                    localStorage.setItem("usuario", JSON.stringify({
                        id_usuario: data.usuario.id_usuario,
                        username: data.usuario.username,
                        correo: data.usuario.correo,
                        foto: data.usuario.foto_perfil,
                        nivel: data.usuario.codigo_nivel_actual
                    }));
                    window.location.href = "home.html";
                } else if (errorLogin) {
                    errorLogin.textContent = data.error || "Credenciales incorrectas";
                }
            } catch (err) {
                if (errorLogin) errorLogin.textContent = "No se pudo conectar con el servidor.";
            } finally {
                if (btnSubmitLogin) btnSubmitLogin.disabled = false;
            }
        });
    }

    if (formRegistro) {
        const btnSubmitRegistro = formRegistro.querySelector('button[type="submit"]');

        formRegistro.addEventListener("submit", async function (e) {
            e.preventDefault();
            if (errorMsg) errorMsg.textContent = "";

            const username = document.getElementById("username")
                ? document.getElementById("username").value.trim()
                : "";
            const correo = document.getElementById("correo")
                ? document.getElementById("correo").value.trim()
                : "";
            const password = document.getElementById("password")
                ? document.getElementById("password").value
                : "";
            const confirmar = document.getElementById("confirmar")
                ? document.getElementById("confirmar").value
                : "";
            const archivo = inputFoto && inputFoto.files && inputFoto.files[0] ? inputFoto.files[0] : null;
            const foto = archivo ? archivo.name : "Antonio pancita arriba.jpeg";

            if (!username || !correo || !password || !confirmar) {
                if (errorMsg) errorMsg.textContent = "Por favor completa todos los campos";
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
                if (errorMsg) errorMsg.textContent = "Ingresa un correo electrónico válido";
                return;
            }

            if (password !== confirmar) {
                if (errorMsg) errorMsg.textContent = "Las contraseñas no coinciden";
                return;
            }

            if (btnSubmitRegistro) btnSubmitRegistro.disabled = true;

            try {
                const res = await fetch("api.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        accion: "registro",
                        username: username,
                        correo: correo,
                        password: password,
                        foto: foto
                    })
                });

                const data = await res.json();

                if (res.ok && data.ok) {
                    localStorage.setItem("usuario", JSON.stringify({
                        id_usuario: data.id_usuario,
                        username: username,
                        correo: correo,
                        foto: foto,
                        nivel: "A1"
                    }));
                    window.location.href = "home.html";
                } else if (errorMsg) {
                    errorMsg.textContent = data.error || "No se pudo registrar el usuario";
                }
            } catch (err) {
                if (errorMsg) errorMsg.textContent = "No se pudo conectar con el servidor.";
            } finally {
                if (btnSubmitRegistro) btnSubmitRegistro.disabled = false;
            }
        });
    }
});
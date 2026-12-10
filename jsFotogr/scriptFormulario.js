(function () {
    "use strict";

    const EMAILJS_SERVICE_ID = "service_x3dvhqc";
    const EMAILJS_TEMPLATE_ID = "template_jd5j3i3";
    const EMAILJS_PUBLIC_KEY = "FLCvsaSBa0Fl16g8S";

    let emailjsInicializado = false;
    let enviandoFormulario = false;

    function inicializarEmailJS() {
        if (emailjsInicializado) return true;
        if (typeof emailjs === "undefined") return false;

        try {
            emailjs.init(EMAILJS_PUBLIC_KEY);
            emailjsInicializado = true;
            return true;
        } catch (error) {
            console.error("Error inicializando EmailJS:", error);
            return false;
        }
    }

    async function obtenerRespuestaRecaptcha() {
        if (
            typeof grecaptcha !== "undefined" &&
            typeof grecaptcha.getResponse === "function"
        ) {
            return grecaptcha.getResponse();
        }

        if (typeof window.cargarRecaptcha === "function") {
            await window.cargarRecaptcha();

            if (
                typeof grecaptcha !== "undefined" &&
                typeof grecaptcha.getResponse === "function"
            ) {
                return grecaptcha.getResponse();
            }
        }

        throw new Error("Google reCAPTCHA no está disponible.");
    }

    function resetearRecaptcha() {
        if (
            typeof grecaptcha !== "undefined" &&
            typeof grecaptcha.reset === "function"
        ) {
            try {
                grecaptcha.reset();
            } catch (error) {
                console.warn("Error reiniciando reCAPTCHA:", error);
            }
        }
    }

    function configurarFormulario() {
        const form = document.getElementById("contact-form");

        if (!form) return;

        const btn = form.querySelector('button[type="submit"]');
        const nombre = document.getElementById("name");
        const email = document.getElementById("email");
        const mensaje = document.getElementById("message");

        if (!btn || !nombre || !email || !mensaje) {
            console.error("Faltan elementos necesarios del formulario.");
            return;
        }

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (enviandoFormulario) return;

            if (!inicializarEmailJS()) {
                alert("El servicio de contacto no está disponible. Inténtalo más tarde.");
                return;
            }

            enviandoFormulario = true;

            const textoOriginal = btn.innerText;
            btn.disabled = true;
            btn.innerText = "Comprobando...";

            try {
                const respuesta = await obtenerRespuestaRecaptcha();

                if (!respuesta) {
                    alert("Por favor, verifica que no eres un robot.");
                    return;
                }

                btn.innerText = "Enviando...";

                await emailjs.send(
                    EMAILJS_SERVICE_ID,
                    EMAILJS_TEMPLATE_ID,
                    {
                        from_name: nombre.value,
                        reply_to: email.value,
                        message: mensaje.value,
                        to_name: "RS Revolution"
                    }
                );

                form.reset();
                resetearRecaptcha();

                alert("¡Mensaje enviado con éxito!");

            } catch (error) {
                console.error("Error enviando el formulario:", error);
                resetearRecaptcha();

                alert("No se ha podido enviar el mensaje. Inténtalo de nuevo.");

            } finally {
                enviandoFormulario = false;
                btn.disabled = false;
                btn.innerText = textoOriginal;
            }
        });
    }

    function iniciar() {
        inicializarEmailJS();
        configurarFormulario();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();
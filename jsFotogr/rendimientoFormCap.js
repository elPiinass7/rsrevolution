(function () {

    "use strict";

    let recaptchaPromise = null;

    const RECAPTCHA_URL =
        "https://www.google.com/recaptcha/api.js";


    function recaptchaDisponible() {

        return (
            typeof window.grecaptcha !== "undefined" &&
            typeof window.grecaptcha.getResponse === "function"
        );
    }

    function cargarRecaptcha() {

        if (recaptchaDisponible()) {
            return Promise.resolve(window.grecaptcha);
        }

        if (recaptchaPromise) {
            return recaptchaPromise;
        }

        recaptchaPromise = new Promise(function (resolve, reject) {

            let script = document.querySelector(
                'script[src*="google.com/recaptcha/api.js"]'
            );

            if (!script) {

                script = document.createElement("script");

                script.src = RECAPTCHA_URL;
                script.async = true;
                script.defer = true;

                document.head.appendChild(script);
            }

            if (recaptchaDisponible()) {
                resolve(window.grecaptcha);
                return;
            }

            script.addEventListener("load", function () {

                if (recaptchaDisponible()) {
                    resolve(window.grecaptcha);
                } else {
                    reject(
                        new Error("Google reCAPTCHA no está disponible.")
                    );
                }

            }, { once: true });

            script.addEventListener("error", function () {

                reject(
                    new Error("No se ha podido cargar Google reCAPTCHA.")
                );

            }, { once: true });

        });

        recaptchaPromise = recaptchaPromise.catch(function (error) {

            console.error("Error cargando reCAPTCHA:", error);

            recaptchaPromise = null;

            throw error;
        });

        return recaptchaPromise;
    }

    window.cargarRecaptcha = cargarRecaptcha;

    function iniciarCargaDiferida() {

        const form = document.querySelector("#contact-form");

        if (!form) {
            return;
        }

        if ("IntersectionObserver" in window) {

            const observer = new IntersectionObserver(
                function (entries) {

                    if (entries.some(function (entry) {
                        return entry.isIntersecting;
                    })) {

                        cargarRecaptcha().catch(function () {
                        });

                        observer.disconnect();
                    }

                },
                {
                    rootMargin: "200px"
                }
            );

            observer.observe(form);

        } else {

            cargarRecaptcha().catch(function () {
            });
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarCargaDiferida
        );

    } else {

        iniciarCargaDiferida();
    }

})();
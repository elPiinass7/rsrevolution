
(function () {
    "use strict";

    const paginasCamaleon = [
        "contacto.html",
        "sobrenosotros.html",
        "privacidad.html",
        "condiciones.html"
    ];

    const coloresOriginales = new WeakMap();

    const pathname = window.location.pathname.toLowerCase();

    const esPrivacidadOCondiciones =
        pathname.endsWith("privacidad.html") ||
        pathname.endsWith("condiciones.html");

    function obtenerTema() {
        try {
            return localStorage.getItem("rs_theme") || "blue";
        } catch (error) {
            return "blue";
        }
    }

    function guardarTema(tema) {
        try {
            localStorage.setItem("rs_theme", tema);
        } catch (error) {
            console.warn("No se ha podido guardar el tema:", error);
        }
    }

    function esPaginaCamaleon() {
        return paginasCamaleon.some(pagina => pathname.endsWith(pagina));
    }

    function actualizarColorFooter(isGold) {
        document.querySelectorAll("footer").forEach(footer => {
            const elementos = [footer, ...footer.querySelectorAll("*")];

            elementos.forEach(elemento => {
                if (elemento.matches("img, svg, iframe, canvas, video, audio")) {
                    return;
                }

                if (isGold) {
                    if (!coloresOriginales.has(elemento)) {
                        coloresOriginales.set(elemento, {
                            color: elemento.style.getPropertyValue("color"),
                            priority: elemento.style.getPropertyPriority("color")
                        });
                    }

                    elemento.style.setProperty("color", "#000", "important");
                } else if (coloresOriginales.has(elemento)) {
                    const original = coloresOriginales.get(elemento);

                    if (original.color) {
                        elemento.style.setProperty(
                            "color",
                            original.color,
                            original.priority
                        );
                    } else {
                        elemento.style.removeProperty("color");
                    }

                    coloresOriginales.delete(elemento);
                }
            });
        });
    }

    function actualizarColorNegritas() {
        if (!esPrivacidadOCondiciones) return;

        document.querySelectorAll("main strong").forEach(elemento => {
            elemento.style.setProperty("color", "#fff", "important");
        });
    }

    function aplicarTema(isGold) {
        document.body.classList.toggle("gold-theme", isGold);
        actualizarColorFooter(isGold);
        actualizarColorNegritas();
    }

    function inicializarLoader() {
        const loader = document.getElementById("slider-loader");

        if (!loader) return;

        loader.style.opacity = "0";
        setTimeout(() => loader.remove(), 600);
    }

    function inicializarSlider() {
        const sliderTrack = document.getElementById("sliderTrack");
        const container = document.querySelector(".slider-container");

        if (!sliderTrack || !container) return;

        const slides = Array.from(sliderTrack.querySelectorAll(".slide"));

        if (!slides.length) return;

        let currentIndex = 0;
        let resizeTimeout;

        function actualizarSlider(animate = true) {
            const slideWidth = slides[0].offsetWidth;

            if (!slideWidth || !container.offsetWidth) return;

            const gap = parseFloat(getComputedStyle(sliderTrack).gap) || 0;
            const offset = currentIndex * (slideWidth + gap);
            const translateX =
                container.offsetWidth / 2 - offset - slideWidth / 2;

            sliderTrack.style.transition = animate
                ? "transform 0.5s ease"
                : "none";

            sliderTrack.style.transform = `translateX(${translateX}px)`;

            slides.forEach((slide, index) => {
                slide.classList.toggle("active", index === currentIndex);
            });
        }

        function siguienteSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            actualizarSlider();
        }

        actualizarSlider(false);

        if (slides.length > 1) {
            setInterval(siguienteSlide, 2500);
        }

        window.addEventListener("resize", function () {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => actualizarSlider(false), 100);
        });
    }

    function inicializarTextoAnimado() {
        const textElement = document.getElementById("changing-text");

        if (!textElement) return;

        const palabras = ["PASIÓN", "POTENCIA", "VELOCIDAD", "CALIDAD"];

        let wordIndex = 0;
        let letterIndex = 0;
        let isDeleting = false;

        function escribir() {
            const palabra = palabras[wordIndex];

            letterIndex += isDeleting ? -1 : 1;
            textElement.textContent = palabra.substring(0, letterIndex);

            if (!isDeleting && letterIndex === palabra.length) {
                setTimeout(() => {
                    isDeleting = true;
                    escribir();
                }, 1000);

                return;
            }

            if (isDeleting && letterIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % palabras.length;
            }

            setTimeout(escribir, isDeleting ? 50 : 100);
        }

        escribir();
    }

    function actualizarSelector() {
        const toggle = document.getElementById("pageSwitch");
        const textFoto = document.getElementById("text-foto");
        const textEvent = document.getElementById("text-event");
        const logoLink = document.querySelector(".navbar-brand");

        if (pathname.endsWith("eventos.html")) {
            guardarTema("gold");
        } else if (
            pathname.endsWith("fotografia.html") ||
            pathname.endsWith("galeria.html") ||
            pathname.endsWith("descargas.html")
        ) {
            guardarTema("blue");
        }

        const isGold = obtenerTema() === "gold";

        if (esPaginaCamaleon()) {
            aplicarTema(isGold);
        }

        if (toggle) {
            toggle.checked = isGold;
        }

        if (textEvent) {
            textEvent.classList.toggle("active-gold", isGold);
        }

        if (textFoto) {
            textFoto.classList.toggle("active-blue", !isGold);
        }

        if (logoLink) {
            logoLink.href = isGold ? "eventos.html" : "fotografia.html";
        }
    }

    function cambiarPagina(checkbox) {
        if (!checkbox) return;

        const isGold = checkbox.checked;

        guardarTema(isGold ? "gold" : "blue");

        const logoLink = document.querySelector(".navbar-brand");
        const textFoto = document.getElementById("text-foto");
        const textEvent = document.getElementById("text-event");

        if (esPaginaCamaleon()) {
            aplicarTema(isGold);

            if (textEvent) {
                textEvent.classList.toggle("active-gold", isGold);
            }

            if (textFoto) {
                textFoto.classList.toggle("active-blue", !isGold);
            }

            if (logoLink) {
                logoLink.href = isGold ? "eventos.html" : "fotografia.html";
            }

            return;
        }

        window.location.href = isGold ? "eventos.html" : "fotografia.html";
    }

    window.togglePage = cambiarPagina;

    document.addEventListener("DOMContentLoaded", function () {
        inicializarLoader();
        inicializarSlider();
        inicializarTextoAnimado();
        actualizarSelector();
        actualizarColorNegritas();
    });

    window.addEventListener("load", inicializarLoader);
})();
(function () {
    "use strict";

    function inicializarLoader() {
        const loader = document.getElementById("slider-loader");

        if (!loader) return;

        loader.style.opacity = "0";
        loader.style.pointerEvents = "none";

        setTimeout(() => loader.remove(), 600);
    }

    function inicializarSlider() {
        const sliderTrack = document.getElementById("sliderTrack");
        const container = document.querySelector(".slider-container");

        if (!sliderTrack || !container) return;

        const slides = Array.from(sliderTrack.querySelectorAll(".slide"));

        if (slides.length === 0) return;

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

            resizeTimeout = setTimeout(() => {
                actualizarSlider(false);
            }, 100);
        });
    }

    function inicializarTextoAnimado() {
        const textElement = document.getElementById("changing-text");

        if (!textElement) return;

        const palabras = [
            "PASIÓN",
            "POTENCIA",
            "VELOCIDAD",
            "CALIDAD"
        ];

        let wordIndex = 0;
        let letterIndex = 0;
        let isDeleting = false;

        function efectoEscritura() {
            const palabra = palabras[wordIndex];

            if (isDeleting) {
                letterIndex--;
            } else {
                letterIndex++;
            }

            textElement.textContent = palabra.substring(0, letterIndex);

            if (!isDeleting && letterIndex === palabra.length) {
                setTimeout(() => {
                    isDeleting = true;
                    efectoEscritura();
                }, 1000);

                return;
            }

            if (isDeleting && letterIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % palabras.length;
            }

            setTimeout(efectoEscritura, isDeleting ? 50 : 100);
        }

        efectoEscritura();
    }

    function iniciar() {
        inicializarLoader();
        inicializarSlider();
        inicializarTextoAnimado();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }

    window.addEventListener("load", inicializarLoader);

})();
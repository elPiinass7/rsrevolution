(function () {
    "use strict";

    const scrollBtn = document.getElementById("scrollTopBtn");

    if (!scrollBtn) return;

    function actualizarBoton() {
        scrollBtn.style.display = window.scrollY > 150 ? "flex" : "none";
    }

    function subirArriba() {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    window.addEventListener("scroll", actualizarBoton, { passive: true });
    window.addEventListener("load", actualizarBoton);

    window.scrollToTop = subirArriba;

    actualizarBoton();
})();
(function () {
    "use strict";

    const btnLang = document.getElementById("toggleLang");
    const textoES = document.getElementById("texto-es");
    const textoEN = document.getElementById("texto-en");

    if (!btnLang || !textoES || !textoEN) return;

    btnLang.addEventListener("click", function () {
        const mostrarIngles = textoES.style.display !== "none";

        textoES.style.display = mostrarIngles ? "none" : "block";
        textoEN.style.display = mostrarIngles ? "block" : "none";

        btnLang.textContent = mostrarIngles ? "Español" : "English";
    });
})();
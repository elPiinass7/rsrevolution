(function () {

    "use strict";

    const RS_GA_MEASUREMENT_ID = "G-0FLF50C05Z";

    const CONSENT_KEY = "rs_cookies_consent";
    const CONSENT_DETAILS_KEY = "rs_cookies_consent_details";
    const CONSENT_VERSION = "2.0";

    let googleAnalyticsLoaded = false;

    window.dataLayer = window.dataLayer || [];

    window.gtag = window.gtag || function () {
        window.dataLayer.push(arguments);
    };

    window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
    });

    function getConsent() {

        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch (error) {
            console.warn(
                "No se ha podido leer el consentimiento:",
                error
            );

            return null;
        }
    }

    function saveConsent(value) {

        const details = {
            decision: value,
            date: new Date().toISOString(),
            version: CONSENT_VERSION
        };

        try {

            localStorage.setItem(CONSENT_KEY, value);

            localStorage.setItem(
                CONSENT_DETAILS_KEY,
                JSON.stringify(details)
            );

        } catch (error) {

            console.warn(
                "No se ha podido guardar el consentimiento:",
                error
            );
        }
    }

    function activarGoogleAnalytics() {

        if (googleAnalyticsLoaded) {
            return;
        }

        if (getConsent() !== "aceptadas") {
            return;
        }

        googleAnalyticsLoaded = true;

        window.gtag("consent", "update", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        window.gtag("js", new Date());

        window.gtag("config", RS_GA_MEASUREMENT_ID);

        const existingScript = document.querySelector(
            'script[src*="googletagmanager.com/gtag/js"]'
        );

        if (!existingScript) {

            const analyticsScript = document.createElement("script");

            analyticsScript.async = true;

            analyticsScript.src =
                "https://www.googletagmanager.com/gtag/js?id=" +
                RS_GA_MEASUREMENT_ID;

            analyticsScript.onerror = function () {

                console.error(
                    "No se ha podido cargar Google Analytics."
                );

                googleAnalyticsLoaded = false;
            };

            document.head.appendChild(analyticsScript);
        }
    }

    function inicializarCookies() {

        const currentUrl = window.location.pathname.toLowerCase();

        const isIndex =
            currentUrl === "/" ||
            currentUrl.endsWith("/index.html");

        const isGoldPage = currentUrl.includes("eventos");

        const isBluePage =
            currentUrl.includes("fotografia") ||
            currentUrl.includes("galeria") ||
            currentUrl.includes("descargas");

        const pageSwitch = document.getElementById("pageSwitch");

        const isPortada = isIndex && !pageSwitch;

        if (document.getElementById("cookie-banner")) {
            return;
        }

        const banner = document.createElement("div");

        banner.id = "cookie-banner";

        banner.setAttribute("role", "dialog");
        banner.setAttribute("aria-label", "Preferencias de cookies");
        banner.setAttribute("aria-live", "polite");

        banner.innerHTML = `
            <p class="cookie-text">
                En RS Revolution utilizamos cookies necesarias para el funcionamiento
                de la web y, si nos das permiso, cookies analíticas para conocer cómo
                se utiliza el sitio.
                <a href="privacidad.html"
                   style="color: inherit; text-decoration: underline; margin-left: 5px;">
                    Privacidad
                </a>
            </p>

            <div class="cookie-buttons">
                <button id="btn-rechazar-cookies"
                        class="btn-rechazar"
                        type="button">
                    SOLO BÁSICO
                </button>

                <button id="btn-aceptar-cookies"
                        class="btn-aceptar"
                        type="button">
                    ACEPTAR TODAS
                </button>
            </div>
        `;

        document.body.appendChild(banner);

        const btnAceptar = document.getElementById(
            "btn-aceptar-cookies"
        );

        const btnRechazar = document.getElementById(
            "btn-rechazar-cookies"
        );

        let cookieBtn = null;

        if (isPortada) {

            cookieBtn = document.createElement("button");

            cookieBtn.id = "cookie-toggle-btn";
            cookieBtn.type = "button";
            cookieBtn.innerHTML = "🍪";

            cookieBtn.title = "Configurar preferencias de cookies";

            cookieBtn.setAttribute(
                "aria-label",
                "Configurar preferencias de cookies"
            );

            cookieBtn.setAttribute("aria-expanded", "false");

            document.body.appendChild(cookieBtn);

            cookieBtn.addEventListener("click", function () {

                const isVisible = banner.classList.contains("show");

                if (isVisible) {
                    cerrarPanelCookies();
                } else {
                    abrirPanelCookies();
                }
            });
        }

        function abrirPanelCookies() {

            banner.classList.add("show");

            if (cookieBtn) {
                cookieBtn.setAttribute("aria-expanded", "true");
            }
        }

        function cerrarPanelCookies() {

            banner.classList.remove("show");

            if (cookieBtn) {
                cookieBtn.setAttribute("aria-expanded", "false");
            }
        }

        function obtenerTemaActual() {

            if (isGoldPage) {
                return "gold";
            }

            if (isBluePage) {
                return "blue";
            }

            try {

                const savedTheme = localStorage.getItem("rs_theme");

                return savedTheme === "gold" ? "gold" : "blue";

            } catch (error) {

                console.warn(
                    "No se ha podido recuperar el tema:",
                    error
                );

                return "blue";
            }
        }


        function updateBannerTheme() {

            if (isPortada) {

                banner.classList.add("banner-index");

                banner.style.borderTop = "none";

                btnAceptar.style.background = "#ffffff";
                btnAceptar.style.color = "#000000";

                return;
            }

            const currentTheme = obtenerTemaActual();

            const themeColor =
                currentTheme === "gold"
                    ? "#D4AF37"
                    : "#34b1ff";

            banner.classList.remove("banner-index");

            banner.style.borderTop = `2px solid ${themeColor}`;

            btnAceptar.style.background = themeColor;
            btnAceptar.style.color = "#000000";
        }

        updateBannerTheme();


        if (pageSwitch) {

            pageSwitch.addEventListener("change", function () {

                const selectedTheme =
                    pageSwitch.checked ? "gold" : "blue";

                try {

                    localStorage.setItem(
                        "rs_theme",
                        selectedTheme
                    );

                } catch (error) {

                    console.warn(
                        "No se ha podido guardar el tema:",
                        error
                    );
                }

                updateBannerTheme();
            });
        }


        btnAceptar.addEventListener("click", function () {

            saveConsent("aceptadas");

            activarGoogleAnalytics();

            cerrarPanelCookies();
        });


        btnRechazar.addEventListener("click", function () {

            saveConsent("rechazadas");

            window.gtag("consent", "update", {
                analytics_storage: "denied",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });

            cerrarPanelCookies();
        });

        const consentimiento = getConsent();

        if (consentimiento === "aceptadas") {

            activarGoogleAnalytics();

        } else if (consentimiento !== "rechazadas") {

            setTimeout(function () {
                abrirPanelCookies();
            }, 1000);
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            inicializarCookies
        );

    } else {

        inicializarCookies();
    }

})();

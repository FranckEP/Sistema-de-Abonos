// Navigation Component
(function () {
  "use strict";

  const navigationConfig = {
    "index.html": {
      title: "Sistema de Abonos",
      activeRole: null,
    },
    "cajero.html": {
      title: "Sistema de Abonos - Cajero",
      activeRole: "cajero",
    },
    "analisisRuta.html": {
      title: "Sistema de Abonos - Análisis de Ruta",
      activeRole: "analista",
    },
  };

  function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.substring(path.lastIndexOf("/") + 1);
    return filename || "index.html";
  }

  function updateNavigation() {
    const currentPage = getCurrentPage();
    const config =
      navigationConfig[currentPage] || navigationConfig["index.html"];

    // Actualizar título de la página
    document.title = config.title;

    // Actualizar h1 en topbar
    const h1 = document.querySelector(".topbar h1");
    if (h1) {
      h1.textContent = config.title;
    }

    // Actualizar badges de navegación
    updateNavigationBadges(currentPage, config.activeRole);
  }

  function updateNavigationBadges(currentPage, activeRole) {
    const nav = document.querySelector(".topbar .roles");
    if (!nav) return;

    // Configuración de las páginas/roles
    const roles = [
      {
        name: "Analista Sensores",
        class: "badge-analista",
        page: "analisisRuta.html",
        role: "analista",
      },
      {
        name: "Cajero",
        class: "badge-caja",
        page: "cajero.html",
        role: "cajero",
      },
      {
        name: "Inicio",
        class: "badge-control",
        page: "index.html",
        role: null,
      },
    ];

    // Limpiar navegación actual
    nav.innerHTML = "";

    // Crear badges
    roles.forEach((roleConfig) => {
      const isActive =
        roleConfig.role === activeRole || roleConfig.page === currentPage;
      const badge = document.createElement(isActive ? "span" : "a");

      badge.className = `role badge ${roleConfig.class}`;
      badge.textContent = roleConfig.name;

      if (!isActive) {
        badge.href = roleConfig.page;
        badge.style.cursor = "pointer";
        badge.style.textDecoration = "none";
        badge.style.opacity = "0.7";
        badge.style.transition = "opacity 0.2s";

        badge.addEventListener("mouseenter", function () {
          this.style.opacity = "1";
        });
        badge.addEventListener("mouseleave", function () {
          this.style.opacity = "0.7";
        });
      } else {
        badge.style.fontWeight = "600";
        badge.style.opacity = "1";
      }

      nav.appendChild(badge);
    });
  }

  // Inicializar
  function init() {
    updateNavigation();

    // Actualizar navegación cuando cambie la URL (por si se usa history API)
    window.addEventListener("popstate", updateNavigation);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

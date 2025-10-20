// Footer Global Component
(function () {
  "use strict";

  function createFooter() {
    const footer = document.createElement("footer");
    footer.className = "foot";

    const currentYear = new Date().getFullYear();

    footer.innerHTML = `
            <div class="bitacora">
                <strong>Bitácora:</strong> descargas, subidas y cruces disponibles para auditoría.
            </div>
            <small>Sistema de Abonos © ${currentYear} • v1.0 • Desarrollado con HTML, CSS y JavaScript</small>
        `;

    return footer;
  }

  function initFooter() {
    // Buscar si ya existe un footer y eliminarlo
    const existingFooter = document.querySelector(".foot");
    if (existingFooter) {
      existingFooter.remove();
    }

    // Agregar el footer al final del body
    const footer = createFooter();
    document.body.appendChild(footer);
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFooter);
  } else {
    initFooter();
  }
})();

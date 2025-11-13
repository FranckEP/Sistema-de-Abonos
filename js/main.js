/**
 * Sistema de Gestión de Abonos - Empresa de Transporte
 *
 * @description Sistema web para gestionar abonos y saldos de conductores.
 *              Integrado con backend PHP y PostgreSQL.
 * @version 1.0.0
 * @date 2025-10-27
 */
(function () {
  "use strict";

  // ====== DATOS DE EJEMPLO PARA AUTOCOMPLETADO ======
  // Datos de conductores para autocompletado (simulación)
  // En producción, estos vendrían de una tabla de conductores
  const vehiculosData = [
    {
      numInterno: "123",
      placa: "ABC-123",
      conductor: "Juan Pérez",
      cedula: "10.234.567",
      empresa: "sodis",
      valorViaje: "45000",
    },
    {
      numInterno: "457",
      placa: "DEF-456",
      conductor: "María García",
      cedula: "20.345.678",
      empresa: "sodetrans",
      valorViaje: "50000",
    },
    {
      numInterno: "789",
      placa: "GHI-789",
      conductor: "Carlos Rodríguez",
      cedula: "30.456.789",
      empresa: "transdiaz",
      valorViaje: "48000",
    },
    {
      numInterno: "321",
      placa: "JKL-321",
      conductor: "Ana Martínez",
      cedula: "40.567.890",
      empresa: "sodis",
      valorViaje: "42000",
    },
    {
      numInterno: "654",
      placa: "MNO-654",
      conductor: "Luis Gómez",
      cedula: "50.678.901",
      empresa: "sodetrans",
      valorViaje: "55000",
    },
  ];

  // ====== VARIABLES GLOBALES ======

  /** @type {Array} Cache de abonos cargados desde la base de datos */
  let abonosCache = [];

  /** @type {number|null} ID del abono que se está editando */
  let editandoAbonoId = null;

  /** @type {Array} Cola de notificaciones activas */
  let notificationQueue = [];

  // ====== FUNCIONES DE UTILIDAD ======

  /**
   * Formatea un número como moneda colombiana
   * @param {number} value - Valor a formatear
   * @returns {string} Valor formateado ($ X.XXX)
   */
  function formatCurrency(value) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  }

  /**
   * Formatea una fecha al formato colombiano
   * @param {Date} date - Fecha a formatear
   * @returns {string} Fecha formateada (DD/MM/YYYY)
   */
  function formatDate(date) {
    return new Intl.DateTimeFormat("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }

  /**
   * Formatea una hora al formato de 24 horas
   * @param {Date} date - Fecha con hora a formatear
   * @returns {string} Hora formateada (HH:MM)
   */
  function formatTime(date) {
    return new Intl.DateTimeFormat("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }

  /**
   * Muestra una notificación toast en pantalla
   * @param {string} message - Mensaje a mostrar
   * @param {string} type - Tipo de notificación (success|error|info)
   */
  function showNotification(message, type = "info") {
    // Crear notificación
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Calcular posición vertical basada en notificaciones existentes
    const existingNotifications = document.querySelectorAll(".notification");
    let topPosition = 80;
    existingNotifications.forEach((notif) => {
      topPosition += notif.offsetHeight + 12; // 12px de espacio entre notificaciones
    });

    notification.style.cssText = `
            position: fixed;
            top: ${topPosition}px;
            right: 20px;
            padding: 16px 24px;
            background: ${
              type === "success"
                ? "#1abc9c"
                : type === "error"
                ? "#e74c3c"
                : "#3498db"
            };
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1001;
            animation: slideIn 0.3s ease;
            font-weight: 500;
            transition: top 0.3s ease;
        `;

    document.body.appendChild(notification);
    notificationQueue.push(notification);

    // Auto-remover después de 3 segundos
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => {
        notification.remove();
        // Remover de la cola
        const index = notificationQueue.indexOf(notification);
        if (index > -1) {
          notificationQueue.splice(index, 1);
        }
        // Reposicionar notificaciones restantes
        reposicionarNotificaciones();
      }, 300);
    }, 3000);
  }

  /**
   * Reposiciona las notificaciones activas después de cerrar una
   */
  function reposicionarNotificaciones() {
    const notifications = document.querySelectorAll(".notification");
    let topPosition = 80;
    notifications.forEach((notif) => {
      notif.style.top = `${topPosition}px`;
      topPosition += notif.offsetHeight + 12;
    });
  }

  // ====== SISTEMA DE DRAWERS (PANELES LATERALES) ======

  /**
   * Inicializa los drawers (paneles laterales) para autorización y edición
   */
  function initDrawer() {
    const openBtn = document.querySelector('[data-ui="open-auth-drawer"]');
    const closeBtn = document.querySelector('[data-ui="close-auth-drawer"]');
    const drawer = document.querySelector(".drawer");

    const closeEditBtn = document.querySelector(
      '[data-ui="close-edit-drawer"]'
    );
    const editDrawer = document.querySelector(".drawer-edit");

    // Crear overlay si no existe
    let overlay = document.querySelector(".drawer-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.className = "drawer-overlay";
      document.body.appendChild(overlay);
    }

    function openDrawer() {
      if (drawer) {
        drawer.setAttribute("aria-hidden", "false");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden"; // Prevenir scroll del body

        // Establecer fecha y hora actual
        const now = new Date();
        const fechaInput = drawer.querySelector('input[name="fecha"]');
        const horaInput = drawer.querySelector('input[name="hora"]');

        if (fechaInput) {
          fechaInput.value = now.toISOString().split("T")[0];
        }
        if (horaInput) {
          const hours = String(now.getHours()).padStart(2, "0");
          const minutes = String(now.getMinutes()).padStart(2, "0");
          horaInput.value = `${hours}:${minutes}`;
        }

        // showNotification('Panel de autorización abierto', 'info');
      }
    }

    function closeDrawer() {
      if (drawer) {
        drawer.setAttribute("aria-hidden", "true");
        overlay.classList.remove("active");
        document.body.style.overflow = ""; // Restaurar scroll
        // showNotification('Panel cerrado', 'info');
      }
    }

    function openEditDrawer() {
      if (editDrawer) {
        editDrawer.setAttribute("aria-hidden", "false");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
      }
    }

    function closeEditDrawer() {
      if (editDrawer) {
        editDrawer.setAttribute("aria-hidden", "true");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
      }
    }

    if (openBtn && drawer) {
      openBtn.addEventListener("click", openDrawer);
    }

    if (closeBtn && drawer) {
      closeBtn.addEventListener("click", closeDrawer);
    }

    if (closeEditBtn && editDrawer) {
      closeEditBtn.addEventListener("click", closeEditDrawer);
    }

    // Cerrar drawers haciendo clic en el overlay
    if (overlay) {
      overlay.addEventListener("click", () => {
        closeDrawer();
        closeEditDrawer();
      });
    }

    // Cerrar drawers con ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (drawer && drawer.getAttribute("aria-hidden") === "false") {
          closeDrawer();
        }
        if (editDrawer && editDrawer.getAttribute("aria-hidden") === "false") {
          closeEditDrawer();
        }
      }
    });

    // Exponer funciones para uso externo
    window.openEditDrawer = openEditDrawer;
    window.closeEditDrawer = closeEditDrawer;
  }

  // ====== SISTEMA DE AUTOCOMPLETADO ======

  /**
   * Inicializa el autocompletado de vehículos y conductores
   */
  function initAutocomplete() {
    const numInternoInput = document.querySelector('input[name="num_interno"]');
    const placaInput = document.querySelector('input[name="placa"]');
    const conductorNombreInput = document.querySelector(
      'input[name="conductor_nombre"]'
    );
    const conductorCedulaInput = document.querySelector(
      'input[name="conductor_cedula"]'
    );
    const empresaSelect = document.querySelector('select[name="empresa"]');
    const conductorInfo = document.getElementById("conductor-info");
    const vehiculosList = document.getElementById("vehiculos-list");
    const placasList = document.getElementById("placas-list");

    if (vehiculosList) {
      vehiculosList.innerHTML = vehiculosData
        .map((v) => `<option value="${v.numInterno}">`)
        .join("");
    }

    if (placasList) {
      placasList.innerHTML = vehiculosData
        .map((v) => `<option value="${v.placa}">`)
        .join("");
    }

    function actualizarDatosConductor(vehiculo) {
      if (vehiculo) {
        placaInput.value = vehiculo.placa;
        if (conductorNombreInput)
          conductorNombreInput.value = vehiculo.conductor;
        if (conductorCedulaInput) conductorCedulaInput.value = vehiculo.cedula;
        if (empresaSelect) empresaSelect.value = vehiculo.empresa;
        if (conductorInfo) conductorInfo.style.display = "grid";
      }
    }

    // Cuando se selecciona un número interno, autocompletar todo
    if (numInternoInput) {
      numInternoInput.addEventListener("input", (e) => {
        const vehiculo = vehiculosData.find(
          (v) => v.numInterno === e.target.value
        );
        actualizarDatosConductor(vehiculo);
      });
    }

    // Cuando se selecciona una placa, autocompletar todo
    if (placaInput) {
      placaInput.addEventListener("input", (e) => {
        const value = e.target.value.toUpperCase();
        const vehiculo = vehiculosData.find((v) => v.placa === value);
        if (vehiculo) {
          numInternoInput.value = vehiculo.numInterno;
          actualizarDatosConductor(vehiculo);
        }
      });
    }
  }

  // ====== GESTIÓN DE FORMULARIOS ======

  /**
   * Inicializa los formularios de autorización y edición
   * Configura validaciones, formatos y eventos
   */
  function initForms() {
    const authForm = document.querySelector(".drawer form");
    const editForm = document.getElementById("edit-abono-form");

    if (authForm) {
      // Inicializar autocompletado
      initAutocomplete();

      // Validación y formato de placa
      const placaInput = authForm.querySelector('input[name="placa"]');
      const numInternoInput = authForm.querySelector(
        'input[name="num_interno"]'
      );

      if (placaInput) {
        placaInput.addEventListener("input", (e) => {
          let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");

          if (value.length > 3) {
            value = value.slice(0, 3) + "-" + value.slice(3, 6);
          }

          e.target.value = value;
        });

        placaInput.addEventListener("blur", (e) => {
          const pattern = /^[A-Z]{3}-[0-9]{3}$/;
          if (e.target.value && !pattern.test(e.target.value)) {
            showNotification(
              "Formato de placa inválido. Use: XXX-000",
              "error"
            );
            e.target.focus();
          }
        });
      }

      if (numInternoInput) {
        numInternoInput.addEventListener("input", (e) => {
          e.target.value = e.target.value.replace(/[^0-9]/g, "");
        });
      }

      // Validación y formato del campo Bono/Pago
      const valorPagoInput = authForm.querySelector('input[name="valor_pago"]');
      if (valorPagoInput) {
        valorPagoInput.addEventListener("input", (e) => {
          e.target.value = e.target.value.replace(/[^0-9]/g, "");
        });
      }

      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(authForm);
        const data = {
          numInterno: formData.get("num_interno"),
          placa: formData.get("placa"),
          conductorNombre: formData.get("conductor_nombre"),
          conductorCedula: formData.get("conductor_cedula"),
          empresa: formData.get("empresa"),
          motivo: formData.get("motivo"),
          descripcion: formData.get("descripcion"),
          fecha: formData.get("fecha"),
          hora: formData.get("hora"),
          valorPago: formData.get("valor_pago"),
          valorViaje: formData.get("valor_viaje") || "0",
        };

        // Validar campos requeridos
        if (
          !data.numInterno ||
          !data.placa ||
          !data.empresa ||
          !data.motivo ||
          !data.fecha ||
          !data.hora ||
          !data.valorPago
        ) {
          showNotification(
            "Por favor, complete todos los campos requeridos",
            "error"
          );
          return;
        }

        // Validar formato de placa
        const placaPattern = /^[A-Z]{3}-[0-9]{3}$/;
        if (!placaPattern.test(data.placa)) {
          showNotification("Formato de placa inválido. Use: XXX-000", "error");
          return;
        }

        console.log("Autorización guardada:", data);

        // Guardar en la base de datos
        const guardado = await guardarAbono(data);

        if (guardado) {
          // Limpiar formulario y cerrar drawer
          authForm.reset();
          const conductorInfo = document.getElementById("conductor-info");
          if (conductorInfo) conductorInfo.style.display = "none";

          const drawer = document.querySelector(".drawer");
          const overlay = document.querySelector(".drawer-overlay");
          if (drawer) {
            drawer.setAttribute("aria-hidden", "true");
            if (overlay) overlay.classList.remove("active");
            document.body.style.overflow = "";
          }
        }
      });

      // Botón cancelar en el formulario
      const cancelBtn = authForm.querySelector(".btn-secondary");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          authForm.reset();
          const conductorInfo = document.getElementById("conductor-info");
          if (conductorInfo) conductorInfo.style.display = "none";

          const drawer = document.querySelector(".drawer");
          const overlay = document.querySelector(".drawer-overlay");
          if (drawer) {
            drawer.setAttribute("aria-hidden", "true");
            if (overlay) overlay.classList.remove("active");
            document.body.style.overflow = "";
          }
          // showNotification('Formulario cancelado', 'info');
        });
      }
    }

    // ====== FORMULARIO DE EDICIÓN ======
    if (editForm) {
      // Validación y formato de campos numéricos
      const valorViajeInput = editForm.querySelector(
        '[name="edit_valor_viaje"]'
      );
      const valorAbonoInput = editForm.querySelector(
        '[name="edit_valor_abono"]'
      );
      const faltanteInput = editForm.querySelector('[name="edit_faltante"]');

      function calcularFaltante() {
        const viaje = parseFloat(valorViajeInput.value) || 0;
        const abono = parseFloat(valorAbonoInput.value) || 0;
        const faltante = viaje - abono;
        faltanteInput.value = formatCurrency(faltante);
      }

      if (valorViajeInput) {
        valorViajeInput.addEventListener("input", (e) => {
          e.target.value = e.target.value.replace(/[^0-9]/g, "");
          calcularFaltante();
        });
      }

      if (valorAbonoInput) {
        valorAbonoInput.addEventListener("input", (e) => {
          e.target.value = e.target.value.replace(/[^0-9]/g, "");
          calcularFaltante();
        });
      }

      // Manejar envío del formulario de edición
      editForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const formData = new FormData(editForm);
        const rowIndex = parseInt(editForm.dataset.editingRow);

        // Validar campos requeridos
        const valorViaje = formData.get("edit_valor_viaje");
        const valorAbono = formData.get("edit_valor_abono");

        if (!valorViaje || !valorAbono) {
          showNotification("Complete todos los campos requeridos", "error");
          return;
        }

        // Buscar la fila en la tabla de abonos
        const sections = document.querySelectorAll("section.card");
        const abonosSection = sections[1];
        const tbody = abonosSection?.querySelector("table.listabx tbody");

        if (!tbody) {
          showNotification("Error al actualizar el abono", "error");
          return;
        }

        const row = tbody.children[rowIndex];
        if (!row) {
          showNotification("No se encontró el registro a editar", "error");
          return;
        }

        // Actualizar los valores en la fila
        const cells = row.querySelectorAll("td");
        cells[6].textContent = formatCurrency(parseFloat(valorViaje));
        cells[7].textContent = formatCurrency(parseFloat(valorAbono));
        cells[8].textContent = faltanteInput.value;

        // Recalcular totales
        calculateTotals();

        // Cerrar drawer y mostrar mensaje
        if (window.closeEditDrawer) {
          window.closeEditDrawer();
        }
        showNotification("Abono actualizado exitosamente", "success");
      });

      // Botón cancelar en el formulario de edición
      const cancelEditBtn = editForm.querySelector('[data-ui="cancel-edit"]');
      if (cancelEditBtn) {
        cancelEditBtn.addEventListener("click", () => {
          if (window.closeEditDrawer) {
            window.closeEditDrawer();
          }
        });
      }
    }
  }

  // ====== FUNCIONES DE UTILIDAD PARA MAPEO DE DATOS ======

  /**
   * Convierte código de motivo a texto legible
   * @param {string} motivo - Código del motivo
   * @returns {string} Texto del motivo
   */
  function getMotivoText(motivo) {
    const motivos = {
      abono_por_recargo: "Abono por recargo",
      abono_por_viaje: "Abono por viaje",
      abono_por_atraso: "Abono por atraso",
      abono_por_faltante: "Abono por faltante",
      otro: "Otro",
    };
    return motivos[motivo] || motivo;
  }

  // ====== GESTIÓN DE BOTONES DE ACCIÓN ======

  /**
   * Inicializa los event listeners para botones de eliminar y editar
   * Usa delegación de eventos para elementos dinámicos
   */
  function initDeleteButtons() {
    document.addEventListener("click", async (e) => {
      // Botón de eliminar con clase btn-delete
      if (e.target.matches(".btn-delete") || e.target.closest(".btn-delete")) {
        const button = e.target.matches(".btn-delete")
          ? e.target
          : e.target.closest(".btn-delete");
        const abonoId = button.getAttribute("data-id");

        if (abonoId && confirm("¿Está seguro de eliminar este abono?")) {
          await eliminarAbonoAPI(abonoId);
        }
        return;
      }

      // Botón de editar con clase btn-edit
      if (e.target.matches(".btn-edit") || e.target.closest(".btn-edit")) {
        const button = e.target.matches(".btn-edit")
          ? e.target
          : e.target.closest(".btn-edit");
        const abonoId = button.getAttribute("data-id");

        if (abonoId) {
          await cargarAbonoParaEditar(abonoId);
        }
        return;
      }

      // Eliminar autorización (ahora desde BD)
      if (e.target.matches('[data-ui="delete-auth"]')) {
        const button = e.target;
        const abonoId = button.getAttribute("data-id");

        if (abonoId && confirm("¿Está seguro de eliminar esta autorización?")) {
          await eliminarAbonoAPI(abonoId);
        }
        return;
      }

      // Eliminar abono (ahora desde BD)
      if (e.target.matches('[data-ui="delete-abono"]')) {
        const button = e.target;
        const abonoId = button.getAttribute("data-id");

        if (abonoId && confirm("¿Está seguro de eliminar este abono?")) {
          await eliminarAbonoAPI(abonoId);
        }
        return;
      }

      // Editar abono (ahora desde BD)
      if (e.target.matches('[data-ui="edit-abono"]')) {
        const button = e.target;
        const abonoId = button.getAttribute("data-id");

        if (abonoId) {
          await cargarAbonoParaEditar(abonoId);
        }
        return;
      }
    });
  }

  // ====== SISTEMA DE FILTROS ======

  /**
   * Inicializa los filtros de fecha y búsqueda
   */
  function initFilters() {
    const nowBtn = document.querySelector(".filters .btn-light");
    const dateInput = document.querySelector('[name="filtro_fecha"]');
    const searchBtn = document.querySelector(".filters .btn-outline");

    if (nowBtn && dateInput) {
      nowBtn.addEventListener("click", () => {
        const today = new Date();
        dateInput.value = today.toISOString().split("T")[0];
        showNotification("Fecha actualizada a hoy", "success");
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener("click", () => {
        const fecha = dateInput?.value;
        console.log("Buscando registros para:", fecha);
        showNotification(
          `Buscando registros${fecha ? " para " + fecha : ""}...`,
          "info"
        );
        // Aquí iría la lógica de búsqueda/filtrado
      });
    }
  }

  // ====== SISTEMA DE FIRMA DIGITAL ======

  /**
   * Inicializa el sistema de firma digital
   * @todo Implementar canvas para firma real
   */
  function initSignature() {
    const signaturePad = document.querySelector(".signature-pad");
    const clearBtn = document.querySelector(".signature-actions .btn-light");
    const saveBtn = document.querySelector(".signature-actions .btn-primary");

    let isDrawing = false;

    if (signaturePad) {
      signaturePad.style.cursor = "crosshair";

      signaturePad.addEventListener("mousedown", () => {
        isDrawing = true;
        signaturePad.querySelector(".signature-placeholder")?.remove();
        showNotification("Firmando...", "info");
      });

      signaturePad.addEventListener("mouseup", () => {
        isDrawing = false;
      });

      signaturePad.addEventListener("mousemove", (e) => {
        if (isDrawing) {
          // Aquí iría la lógica de dibujo con canvas
          console.log("Dibujando firma", e.offsetX, e.offsetY);
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (
          signaturePad &&
          !signaturePad.querySelector(".signature-placeholder")
        ) {
          signaturePad.innerHTML =
            '<div class="signature-placeholder">✍️ Firma aquí (lápiz óptico)</div>';
          showNotification("Firma limpiada", "success");
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        console.log("Guardando firma...");
        showNotification("Firma guardada exitosamente", "success");
        // Aquí iría la lógica para guardar la firma
      });
    }
  }

  // ====== GESTIÓN DE CHECKBOXES ======

  /**
   * Inicializa los event listeners para checkboxes de egreso confirmado
   */
  function initEgresoCheckboxes() {
    // Usar delegación de eventos para checkboxes existentes y futuros
    document.addEventListener("change", (e) => {
      if (e.target.matches('input[type="checkbox"][aria-label*="Egreso"]')) {
        const estado = e.target.checked ? "confirmado" : "sin confirmar";
        showNotification(`Egreso ${estado}`, "success");
        console.log("Estado de egreso:", estado);
      }
    });
  }

  // ====== INTEGRACIÓN CON BASE DE DATOS ======

  /**
   * Carga todos los abonos desde la API REST
   * @async
   * @returns {Promise<void>}
   */
  async function cargarAbonos() {
    try {
      // Verificar que la función de API esté disponible
      if (typeof window.listarAbonos !== "function") {
        console.warn("⚠️ Función window.listarAbonos no disponible aún");
        return;
      }

      const respuesta = await window.listarAbonos();

      if (respuesta.success && respuesta.data) {
        // La API devuelve data.abonos, no data directamente
        const abonos = respuesta.data.abonos || respuesta.data;
        abonosCache = abonos;
        renderizarAbonos(abonosCache);
        calculateTotals();
        showNotification(`✅ ${abonos.length} abonos cargados`, "success");
        console.log("✅ Abonos cargados:", abonos);
      } else {
        showNotification(
          respuesta.message || "Error al cargar abonos",
          "error"
        );
        console.error("Error al cargar abonos:", respuesta);
      }
    } catch (error) {
      showNotification("Error de conexión al cargar abonos", "error");
      console.error("Error:", error);
    }
  }

  /**
   * Renderiza los abonos en las tablas de la interfaz
   * @param {Array} abonos - Array de objetos de abonos desde la API
   */
  function renderizarAbonos(abonos) {
    // Tabla 1: Autorización de abono (solo en index.html)
    const tbodyAuth = document.querySelector(
      "section.card:nth-of-type(1) table.listabx tbody"
    );

    // Tabla 2: Abonos recibidos (en index.html y cajero.html)
    const tbodyAbonos =
      document.querySelector(
        "section.card:nth-of-type(2) table.listabx tbody"
      ) || document.querySelector("section.card table.listabx tbody");

    // Llenar tabla de autorizaciones si existe (index.html)
    if (tbodyAuth) {
      tbodyAuth.innerHTML = "";
      abonos.forEach((abono) => {
        const row = crearFilaAutorizacion(abono);
        tbodyAuth.appendChild(row);
      });
    }

    // Llenar tabla de abonos recibidos
    if (tbodyAbonos) {
      tbodyAbonos.innerHTML = "";
      abonos.forEach((abono, index) => {
        const row = crearFilaAbono(abono, index + 1);
        tbodyAbonos.appendChild(row);
      });
    } else {
      console.error("No se encontró el tbody de la tabla de abonos");
    }
  }

  /**
   * Crea una fila HTML para la tabla de autorizaciones
   * @param {Object} abono - Objeto abono desde la API
   * @returns {HTMLTableRowElement} Fila de tabla HTML
   */
  function crearFilaAutorizacion(abono) {
    const tr = document.createElement("tr");

    // Extraer hora de la fecha si existe
    const hora = "08:00"; // Por defecto, ya que no tenemos hora en la BD

    tr.innerHTML = `
      <td>${abono.cedula_emp || "N/A"}</td>
      <td>${abono.observacion || "Sin descripción"}</td>
      <td>${abono.fecha || "N/A"}</td>
      <td>${hora}</td>
      <td class="col-actions">
        <button class="icon-btn" title="Eliminar autorización" data-ui="delete-auth" data-id="${
          abono.id
        }">
          ✕
        </button>
      </td>
    `;

    return tr;
  }

  /**
   * Crea una fila HTML completa para la tabla de abonos recibidos
   * @param {Object} abono - Objeto abono desde la API
   * @param {number} numero - Número de fila para display
   * @returns {HTMLTableRowElement} Fila de tabla HTML con todas las columnas
   */
  function crearFilaAbono(abono, numero) {
    const tr = document.createElement("tr");

    // Calcular valores
    const faltante = parseFloat(abono.saldo) > 0 ? parseFloat(abono.saldo) : 0;
    const valorPagado =
      parseFloat(abono.saldo) < 0 ? Math.abs(parseFloat(abono.saldo)) : 0;
    const valorViaje = faltante + valorPagado;

    // Extraer hora (por defecto 08:00)
    const hora = "08:00";

    // Buscar conductor en vehiculosData por cédula
    const conductor = vehiculosData.find(
      (v) =>
        parseInt(v.cedula.replace(/\D/g, "")) === parseInt(abono.cedula_emp)
    );

    const nombreConductor = conductor ? conductor.conductor : "Sin nombre";
    const numInterno = conductor ? conductor.numInterno : "N/A";
    const cedulaFormateada = abono.cedula_emp
      ? abono.cedula_emp.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      : "N/A";

    tr.innerHTML = `
      <td>${numInterno}</td>
      <td>${abono.observacion || "Sin descripción"}</td>
      <td>${abono.fecha || "N/A"}</td>
      <td>${hora}</td>
      <td>${cedulaFormateada}</td>
      <td>${nombreConductor}</td>
      <td class="text-right">${formatCurrency(valorViaje)}</td>
      <td class="text-right">${formatCurrency(valorPagado)}</td>
      <td class="text-right">${formatCurrency(faltante)}</td>
      <td>
        <input type="checkbox" ${abono.abono === 1 ? "checked" : ""} 
               aria-label="Egreso confirmado" 
               data-abono-id="${abono.id}">
      </td>
      <td class="col-actions">
        <button class="icon-btn" title="Editar" data-ui="edit-abono" data-id="${
          abono.id
        }">
          ✎
        </button>
        <button class="icon-btn" title="Eliminar" data-ui="delete-abono" data-id="${
          abono.id
        }">
          ✕
        </button>
      </td>
    `;

    return tr;
  }

  /**
   * Guarda un nuevo abono en la base de datos vía API
   * @async
   * @param {Object} datosFormulario - Datos del formulario de autorización
   * @returns {Promise<boolean>} true si se guardó exitosamente
   */
  async function guardarAbono(datosFormulario) {
    try {
      showNotification("Guardando abono...", "info");

      // Convertir datos del formulario al formato de la API
      const abonoAPI = window.convertirFormularioAAPI(datosFormulario);

      console.log("Datos a enviar:", abonoAPI);

      const respuesta = await window.crearAbono(abonoAPI);

      if (respuesta.success) {
        showNotification("Abono guardado exitosamente", "success");
        await cargarAbonos(); // Recargar lista
        return true;
      } else {
        showNotification(
          respuesta.message || "Error al guardar abono",
          "error"
        );
        console.error("Error al guardar:", respuesta);
        return false;
      }
    } catch (error) {
      showNotification("Error de conexión al guardar", "error");
      console.error("Error:", error);
      return false;
    }
  }

  /**
   * Actualiza un abono existente en la base de datos
   * @async
   * @param {number} id - ID del abono a actualizar
   * @param {Object} datosFormulario - Datos actualizados del formulario
   * @returns {Promise<boolean>} true si se actualizó exitosamente
   */
  async function actualizarAbono(id, datosFormulario) {
    try {
      showNotification("Actualizando abono...", "info");

      const abonoAPI = window.convertirFormularioAAPI(datosFormulario);

      const respuesta = await window.actualizarAbono(id, abonoAPI);

      if (respuesta.success) {
        showNotification("Abono actualizado exitosamente", "success");
        await cargarAbonos(); // Recargar lista
        return true;
      } else {
        showNotification(
          respuesta.message || "Error al actualizar abono",
          "error"
        );
        return false;
      }
    } catch (error) {
      showNotification("Error de conexión al actualizar", "error");
      console.error("Error:", error);
      return false;
    }
  }

  /**
   * Elimina un abono de la base de datos
   * @async
   * @param {number} id - ID del abono a eliminar
   * @returns {Promise<boolean>} true si se eliminó exitosamente
   */
  async function eliminarAbonoAPI(id) {
    try {
      const respuesta = await window.eliminarAbono(id);

      if (respuesta.success) {
        showNotification("Abono eliminado exitosamente", "success");
        await cargarAbonos(); // Recargar lista
        return true;
      } else {
        showNotification(respuesta.message || "Error al eliminar", "error");
        return false;
      }
    } catch (error) {
      showNotification("Error de conexión al eliminar", "error");
      console.error("Error:", error);
      return false;
    }
  }

  /**
   * Carga un abono para editar en el drawer de edición
   * @async
   * @param {number} id - ID del abono a cargar
   * @todo Implementar el mapeo completo de campos al formulario
   */
  async function cargarAbonoParaEditar(id) {
    try {
      const respuesta = await window.buscarAbono(id);

      if (respuesta.success && respuesta.data) {
        editandoAbonoId = id;
        const abono = respuesta.data;

        // Abrir drawer de edición
        const editDrawer = document.querySelector(".drawer-edit");
        const overlay = document.querySelector(".drawer-overlay");

        if (editDrawer) {
          // Rellenar formulario con datos del abono
          const editForm = document.getElementById("edit-abono-form");
          if (editForm) {
            // Aquí necesitarías mapear los campos del abono a los campos del formulario
            // Por ahora, mostramos el drawer
            editDrawer.setAttribute("aria-hidden", "false");
            if (overlay) overlay.classList.add("active");
            document.body.style.overflow = "hidden";

            showNotification("Abono cargado para editar", "info");
          }
        }
      } else {
        showNotification(respuesta.message || "Error al cargar abono", "error");
      }
    } catch (error) {
      showNotification("Error de conexión al cargar", "error");
      console.error("Error:", error);
    }
  }

  // ====== CÁLCULO DE TOTALES ======

  /**
   * Calcula los totales de las columnas Valor Abono y Faltante
   * Compatible con index.html (2 cards) y cajero.html (1 card)
   */
  function calculateTotals() {
    // Buscar la tabla de abonos recibidos
    // En index.html es la segunda card, en cajero.html es la primera (y única)
    const sections = document.querySelectorAll("section.card");
    let abonosSection = sections[1]; // Intentar segunda card primero (index.html)

    // Si no hay segunda card, usar la primera (cajero.html)
    if (!abonosSection) {
      abonosSection = sections[0];
    }

    const table = abonosSection?.querySelector("table.listabx");
    if (!table) return;

    const rows = table.querySelectorAll("tbody tr");
    let totalAbonos = 0;
    let totalFaltante = 0;

    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      // Columna 8: Valor abono (índice 7), Columna 9: Faltante (índice 8)
      if (cells.length >= 9) {
        // Extraer el texto, quitar símbolos de moneda y puntos de miles, mantener solo números
        const abonoText = cells[7]?.textContent.trim() || "0";
        const faltanteText = cells[8]?.textContent.trim() || "0";

        // Limpiar: remover $, espacios, puntos (miles) y dejar solo números y coma/punto decimal
        const abonoClean = abonoText
          .replace(/[$\s]/g, "")
          .replace(/\./g, "")
          .replace(/,/g, ".");
        const faltanteClean = faltanteText
          .replace(/[$\s]/g, "")
          .replace(/\./g, "")
          .replace(/,/g, ".");

        const abono = parseFloat(abonoClean) || 0;
        const faltante = parseFloat(faltanteClean) || 0;

        totalAbonos += abono;
        totalFaltante += faltante;
      }
    });

    // Actualizar totales en el footer de la tabla
    const totalAbonosCell = table.querySelector('[data-total="abonos"]');
    const totalFaltanteCell = table.querySelector('[data-total="faltante"]');

    if (totalAbonosCell)
      totalAbonosCell.textContent = formatCurrency(totalAbonos);
    if (totalFaltanteCell)
      totalFaltanteCell.textContent = formatCurrency(totalFaltante);

    console.log("📊 Totales calculados:", { totalAbonos, totalFaltante });
  }

  // ====== ACTUALIZACIÓN DE FECHA Y HORA ======

  /**
   * Actualiza el display de fecha y hora actual
   */
  function updateCurrentDateTime() {
    const dateTimeElement = document.querySelector('[data-bind="fecha_hora"]');
    if (dateTimeElement) {
      const now = new Date();
      dateTimeElement.textContent = `${formatDate(now)} ${formatTime(now)}`;
    }
  }

  // ====== ESTILOS DINÁMICOS ======

  /**
   * Añade estilos CSS para animaciones si no existen
   */
  function addAnimationStyles() {
    if (!document.getElementById("dynamic-animations")) {
      const style = document.createElement("style");
      style.id = "dynamic-animations";
      style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(400px); opacity: 0; }
                }
            `;
      document.head.appendChild(style);
    }
  }

  // ====== DASHBOARD ======

  /**
   * Cargar estadísticas del dashboard
   * @async
   */
  async function cargarDashboard() {
    try {
      // Verificar que la función de API esté disponible
      if (
        typeof dashboardAPI === "undefined" ||
        typeof dashboardAPI.obtenerEstadisticas !== "function"
      ) {
        console.warn("⚠️ dashboardAPI no disponible aún");
        return;
      }

      // Obtener estadísticas desde la API
      const response = await dashboardAPI.obtenerEstadisticas();
      const data = response.data;

      // Actualizar tarjetas de estadísticas
      const totalAbonosEl = document.getElementById("totalAbonos");
      const valorTotalEl = document.getElementById("valorTotalAbonos");

      if (totalAbonosEl) {
        totalAbonosEl.textContent = data.total_abonos || "0";
      }

      if (valorTotalEl) {
        valorTotalEl.textContent = formatCurrency(data.valor_total_abonos || 0);
      }

      // Renderizar últimos abonos en la tabla
      const tbody = document.getElementById("ultimosAbonosTable");
      if (!tbody) return;

      tbody.innerHTML = "";

      if (!data.ultimos_abonos || data.ultimos_abonos.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center">No hay abonos registrados</td>
          </tr>
        `;
        return;
      }

      // Crear filas para cada abono
      data.ultimos_abonos.forEach((abono) => {
        const tr = document.createElement("tr");

        // Formatear fecha para mostrar solo DD/MM/YYYY
        let fechaFormateada = "-";
        if (abono.fecha) {
          const fecha = new Date(abono.fecha);
          fechaFormateada = fecha.toLocaleDateString("es-CO", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
        }

        tr.innerHTML = `
          <td>${abono.id}</td>
          <td><strong>${abono.cedula_emp || "-"}</strong></td>
          <td>${fechaFormateada}</td>
          <td><span style="background: #e3f2fd; padding: 0.25rem 0.75rem; border-radius: 12px; display: inline-block;">${
            abono.viajes || 0
          }</span></td>
          <td>${formatCurrency(abono.saldo || 0)}</td>
          <td><strong style="color: #28a745;">${formatCurrency(
            abono.abono || 0
          )}</strong></td>
          <td style="color: #6c757d; font-size: 0.95rem;">${
            abono.observacion || "-"
          }</td>
        `;
        tbody.appendChild(tr);
      });

      console.log("✅ Dashboard cargado exitosamente");
    } catch (error) {
      console.error("❌ Error al cargar dashboard:", error);

      // Mostrar error en las tarjetas
      const totalAbonosEl = document.getElementById("totalAbonos");
      const valorTotalEl = document.getElementById("valorTotalAbonos");

      if (totalAbonosEl) {
        totalAbonosEl.innerHTML = '<span class="loading">Error</span>';
      }

      if (valorTotalEl) {
        valorTotalEl.innerHTML = '<span class="loading">Error</span>';
      }

      // Mostrar error en la tabla
      const tbody = document.getElementById("ultimosAbonosTable");
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center" style="color: var(--cl-error);">
              Error al cargar estadísticas. Por favor, recargue la página.
            </td>
          </tr>
        `;
      }

      // Mostrar notificación al usuario
      showNotification("Error al cargar estadísticas del dashboard", "error");
    }
  }

  // ====== INICIALIZACIÓN DEL SISTEMA ======

  /**
   * Función principal de inicialización
   * Se ejecuta cuando el DOM está listo
   * @async
   */
  async function init() {
    console.log("🚀 Sistema de Abonos inicializado");

    // Inicializar componentes de UI
    addAnimationStyles();
    initDrawer();
    initForms();
    initDeleteButtons();
    initFilters();
    initSignature();
    initEgresoCheckboxes();
    calculateTotals();
    updateCurrentDateTime();

    // Cargar dashboard (estadísticas)
    await cargarDashboard();

    // Cargar datos desde la base de datos
    await cargarAbonos();

    // Actualizar fecha/hora cada minuto
    setInterval(updateCurrentDateTime, 60000);
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

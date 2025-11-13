/**
 * CAJERO.JS
 * Lógica para la página de Cajero - Búsqueda y Autorización de Abonos
 * Sistema de Abonos - Empresa de Transporte
 */

(function () {
  "use strict";

  // ====== VARIABLES GLOBALES ======
  let movimientoSeleccionado = null;
  let movimientos = [];

  // ====== ELEMENTOS DEL DOM ======
  const searchForm = document.getElementById("searchForm");
  const searchPlaca = document.getElementById("searchPlaca");
  const searchFecha = document.getElementById("searchFecha");
  const searchRuta = document.getElementById("searchRuta");
  const btnLimpiarBusqueda = document.getElementById("btnLimpiarBusqueda");
  const btnListarTodos = document.getElementById("btnListarTodos");

  const resultsTableBody = document.getElementById("resultsTableBody");
  const resultsCount = document.getElementById("resultsCount");

  const modalAutorizarAbono = document.getElementById("modalAutorizarAbono");
  const formAutorizarAbono = document.getElementById("formAutorizarAbono");
  const closeModalBtns = document.querySelectorAll(".close-modal");

  // ====== FUNCIONES DE UTILIDAD ======

  /**
   * Formatear moneda colombiana
   */
  function formatCurrency(value) {
    const num = parseFloat(value) || 0;
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  }

  /**
   * Formatear fecha DD/MM/YYYY
   */
  function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  /**
   * Mostrar notificación
   */
  function showNotification(message, type = "info") {
    // Crear elemento de notificación
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: ${
        type === "success"
          ? "#28a745"
          : type === "error"
          ? "#dc3545"
          : "#17a2b8"
      };
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Remover después de 3 segundos
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  /**
   * Abrir modal
   */
  function openModal(modal) {
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  /**
   * Cerrar modal
   */
  function closeModal(modal) {
    modal.style.display = "none";
    document.body.style.overflow = "";
  }

  // ====== FUNCIONES DE BÚSQUEDA ======

  /**
   * Realizar búsqueda de movimientos
   */
  async function buscarMovimientos(event) {
    if (event) event.preventDefault();

    const placa = searchPlaca.value.trim();
    const fecha = searchFecha.value.trim();
    const ruta = searchRuta.value.trim();

    // Validar que al menos un campo tenga valor
    if (!placa && !fecha && !ruta) {
      showNotification(
        "Por favor ingrese al menos un criterio de búsqueda",
        "error"
      );
      return;
    }

    try {
      // Mostrar loading
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="11" class="text-center loading">
            <span class="spinner"></span> Buscando registros...
          </td>
        </tr>
      `;

      // Realizar búsqueda
      const response = await vmovAPI.busquedaCombinada({ placa, fecha, ruta });
      movimientos = response.data?.data || response.data || [];

      // Renderizar resultados
      renderResultados(movimientos);

      console.log("✅ Búsqueda exitosa:", movimientos.length, "resultados");
    } catch (error) {
      console.error("❌ Error en búsqueda:", error);
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="color: var(--cl-error);">
            Error al buscar registros: ${error.message}
          </td>
        </tr>
      `;
      resultsCount.textContent = "0 resultados";
      showNotification("Error al buscar registros", "error");
    }
  }

  /**
   * Limpiar formulario de búsqueda
   */
  function limpiarBusqueda() {
    searchPlaca.value = "";
    searchFecha.value = "";
    searchRuta.value = "";

    resultsTableBody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center loading">
          Use los filtros para buscar registros
        </td>
      </tr>
    `;
    resultsCount.textContent = "0 resultados";

    movimientos = [];
  }

  /**
   * Listar todos los movimientos
   */
  async function listarTodos() {
    try {
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="11" class="text-center loading">
            <span class="spinner"></span> Cargando todos los registros...
          </td>
        </tr>
      `;

      const response = await vmovAPI.listar(1, 100);
      movimientos = response.data?.data || response.data || [];

      renderResultados(movimientos);

      console.log("✅ Listado completo:", movimientos.length, "registros");
    } catch (error) {
      console.error("❌ Error al listar:", error);
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center" style="color: var(--cl-error);">
            Error al cargar registros: ${error.message}
          </td>
        </tr>
      `;
      resultsCount.textContent = "0 resultados";
      showNotification("Error al cargar registros", "error");
    }
  }

  /**
   * Renderizar resultados en la tabla
   */
  async function renderResultados(datos) {
    resultsCount.textContent = `${datos.length} resultado${
      datos.length !== 1 ? "s" : ""
    }`;

    if (datos.length === 0) {
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center">
            No se encontraron registros con los criterios especificados
          </td>
        </tr>
      `;
      return;
    }

    resultsTableBody.innerHTML = "";

    // Renderizar cada movimiento y verificar si tiene abono
    for (const mov of datos) {
      const tr = document.createElement("tr");

      // Verificar si ya existe abono para este movimiento
      const abonoInfo = await verificarSiTieneAbono(mov);
      const tieneAbono = abonoInfo.tieneAbono;
      const saldoPendiente = abonoInfo.saldo;

      tr.innerHTML = `
        <td>${formatFecha(mov.fecha) || "-"}</td>
        <td><strong>${mov.cod_veh || "-"}</strong></td>
        <td>${mov.cod_epl || "-"}</td>
        <td>${mov.empresa || "-"}</td>
        <td style="text-align: center;">${mov.viajes || 0}</td>
        <td style="text-align: center; font-weight: 700; color: #28a745;">
          ${formatCurrency(mov.valor || 0)}
        </td>
        <td style="text-align: center; font-weight: 600; color: ${
          saldoPendiente > 0 ? "#dc3545" : "#28a745"
        };">
          ${saldoPendiente !== null ? formatCurrency(saldoPendiente) : "-"}
        </td>
        <td class="col-actions">
          <button 
            class="btn-icon btn-autorizar ${
              tieneAbono ? "btn-autorizado" : ""
            }" 
            data-movimiento='${JSON.stringify(mov)}'
            title="${tieneAbono ? "Completamente pagado" : "Autorizar Abono"}"
            ${tieneAbono ? "disabled" : ""}
          >
            ${tieneAbono ? "✓" : "+"}
          </button>
        </td>
      `;

      // Aplicar estilo a la fila si tiene abono
      if (tieneAbono) {
        tr.style.backgroundColor = "#f0f9f4";
      }

      resultsTableBody.appendChild(tr);
    }

    // Agregar event listeners a los botones de autorizar (solo los activos)
    document
      .querySelectorAll(".btn-autorizar:not([disabled])")
      .forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const movData = JSON.parse(
            e.currentTarget.getAttribute("data-movimiento")
          );
          abrirModalAutorizacion(movData);
        });
      });
  }

  /**
   * Verificar si un movimiento ya tiene abono registrado
   */
  async function verificarSiTieneAbono(movimiento) {
    try {
      if (!movimiento.cod_epl || !movimiento.fecha) {
        return { tieneAbono: false, saldo: null };
      }

      const response = await window.verificarAbonoExistente(
        movimiento.cod_epl,
        movimiento.fecha
      );

      // Marcar como autorizado si existe el abono Y el saldo es 0
      if (response.success && response.data && response.data.existe) {
        const abono = response.data.abono;
        const saldo = parseFloat(abono.saldo) || 0;
        return {
          tieneAbono: saldo === 0,
          saldo: saldo,
        };
      }

      return { tieneAbono: false, saldo: null };
    } catch (error) {
      console.error("Error al verificar abono:", error);
      return { tieneAbono: false, saldo: null };
    }
  }

  /**
   * Formatear fecha a formato legible
   */
  function formatFecha(fecha) {
    if (!fecha) return "";
    try {
      const date = new Date(fecha + "T00:00:00");
      return date.toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch (error) {
      return fecha;
    }
  }

  // ====== FUNCIONES DE AUTORIZACIÓN ======

  /**
   * Abrir modal de autorización con datos pre-cargados
   */
  function abrirModalAutorizacion(movimiento) {
    movimientoSeleccionado = movimiento;

    // Autocompletar campos de solo lectura desde vmov_hev
    document.getElementById("mov_placa").value = movimiento.cod_veh || "";
    document.getElementById("mov_cod_epl").value = movimiento.cod_epl || "";
    document.getElementById("mov_empresa").value = movimiento.empresa || "";
    document.getElementById("mov_valor").value = formatCurrency(
      movimiento.valor || 0
    );

    // Configurar fecha y hora actual
    const now = new Date();
    const fechaInput = document.getElementById("abono_fecha");
    const horaInput = document.getElementById("abono_hora");

    if (fechaInput) {
      fechaInput.value = now.toISOString().split("T")[0];
    }

    if (horaInput) {
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      horaInput.value = `${hours}:${minutes}`;
    }

    // Limpiar campos manuales
    document.getElementById("abono_motivo").value = "";
    document.getElementById("abono_valor_pago").value = "";
    document.getElementById("abono_descripcion").value = "";

    // Abrir modal
    openModal(modalAutorizarAbono);
  }

  /**
   * Procesar autorización de abono
   */
  async function procesarAutorizacion(event) {
    event.preventDefault();

    console.log("🔵 procesarAutorizacion iniciada");
    console.log("Movimiento seleccionado:", movimientoSeleccionado);

    if (!movimientoSeleccionado) {
      showNotification("No hay registro seleccionado", "error");
      return;
    }

    // Obtener datos del formulario
    const valorAbonoIngresado =
      parseFloat(document.getElementById("abono_valor_pago").value) || 0;
    const valorOriginal = movimientoSeleccionado.valor || 0;

    // Preparar datos en el formato que espera caja_abonos
    const abonoData = {
      // Campos requeridos por la tabla caja_abonos
      cedula_emp: movimientoSeleccionado.cod_epl || "",
      fecha: document.getElementById("abono_fecha").value,
      viajes: movimientoSeleccionado.viajes || 1,
      saldo: valorOriginal - valorAbonoIngresado, // Saldo restante después del abono
      abono: valorAbonoIngresado, // VALOR REAL del abono (NUMERIC)
      observacion: `${
        document.getElementById("abono_motivo").options[
          document.getElementById("abono_motivo").selectedIndex
        ]?.text || "Sin motivo"
      } - ${
        document.getElementById("abono_descripcion").value.trim() ||
        "Sin descripción adicional"
      }`,
    };

    // Validaciones
    if (!document.getElementById("abono_motivo").value) {
      showNotification("El motivo de autorización es requerido", "error");
      document.getElementById("abono_motivo").focus();
      return;
    }

    if (!valorAbonoIngresado || valorAbonoIngresado <= 0) {
      showNotification("El valor del abono debe ser mayor a cero", "error");
      document.getElementById("abono_valor_pago").focus();
      return;
    }

    if (!abonoData.fecha) {
      showNotification("La fecha es requerida", "error");
      document.getElementById("abono_fecha").focus();
      return;
    }

    if (!document.getElementById("abono_hora").value) {
      showNotification("La hora es requerida", "error");
      document.getElementById("abono_hora").focus();
      return;
    }

    if (!abonoData.cedula_emp) {
      showNotification(
        "No se encontró el código de empleado en el movimiento",
        "error"
      );
      return;
    }

    console.log("📤 Datos a enviar:", abonoData);

    try {
      // Guardar abono en caja_abonos
      const response = await window.crearAbono(abonoData);

      console.log("📥 Respuesta del servidor:", response);

      if (response.success) {
        const valorFormateado = formatCurrency(valorAbonoIngresado);
        const placaVehiculo = movimientoSeleccionado.cod_veh || "N/A";
        const saldoRestante = abonoData.saldo;

        showNotification(
          `✅ Abono de ${valorFormateado} autorizado para vehículo ${placaVehiculo}`,
          "success"
        );

        // Marcar visualmente la fila como autorizada SOLO SI el saldo quedó en 0
        if (
          saldoRestante === 0 ||
          saldoRestante === "0" ||
          parseFloat(saldoRestante) === 0
        ) {
          marcarMovimientoAutorizado(movimientoSeleccionado);
        }

        // Cerrar modal
        closeModal(modalAutorizarAbono);

        // Limpiar formulario
        formAutorizarAbono.reset();
        movimientoSeleccionado = null;

        console.log("✅ Abono creado:", response.data);
      } else {
        const errorMsg =
          response.message ||
          response.error ||
          "Error desconocido al crear abono";
        console.error("❌ Error del servidor:", errorMsg);
        console.error("❌ Respuesta completa:", response);
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error("❌ Error al autorizar abono:", error);
      console.error("❌ Stack trace:", error.stack);
      showNotification(`Error al autorizar abono: ${error.message}`, "error");
    }
  }

  /**
   * Marcar movimiento como autorizado en la tabla
   */
  function marcarMovimientoAutorizado(movimiento) {
    // Buscar todos los botones de autorizar
    const botones = document.querySelectorAll(".btn-autorizar");

    botones.forEach((btn) => {
      try {
        const movData = JSON.parse(btn.getAttribute("data-movimiento"));

        // Comparar por cod_veh y cod_epl (identificadores únicos)
        if (
          movData.cod_veh === movimiento.cod_veh &&
          movData.cod_epl === movimiento.cod_epl
        ) {
          // Cambiar el botón por un check verde
          btn.innerHTML = "✓";
          btn.classList.add("btn-autorizado");
          btn.disabled = true;
          btn.title = "Abono ya autorizado";
          btn.style.backgroundColor = "#28a745";
          btn.style.cursor = "not-allowed";
          btn.style.opacity = "0.8";

          // Opcional: Agregar clase a la fila completa
          const fila = btn.closest("tr");
          if (fila) {
            fila.style.backgroundColor = "#f0f9f4";
          }
        }
      } catch (error) {
        console.error("Error al procesar botón:", error);
      }
    });
  }

  // ====== EVENT LISTENERS ======

  /**
   * Inicializar event listeners
   */
  function initEventListeners() {
    // Búsqueda
    if (searchForm) {
      searchForm.addEventListener("submit", buscarMovimientos);
    }

    if (btnLimpiarBusqueda) {
      btnLimpiarBusqueda.addEventListener("click", limpiarBusqueda);
    }

    if (btnListarTodos) {
      btnListarTodos.addEventListener("click", listarTodos);
    }

    // Modal
    if (formAutorizarAbono) {
      formAutorizarAbono.addEventListener("submit", procesarAutorizacion);
    }

    closeModalBtns.forEach((btn) => {
      btn.addEventListener("click", () => closeModal(modalAutorizarAbono));
    });

    // Cerrar modal al hacer click fuera
    if (modalAutorizarAbono) {
      modalAutorizarAbono.addEventListener("click", (e) => {
        if (e.target === modalAutorizarAbono) {
          closeModal(modalAutorizarAbono);
        }
      });
    }

    // Cerrar modal con ESC
    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        modalAutorizarAbono.classList.contains("active")
      ) {
        closeModal(modalAutorizarAbono);
      }
    });
  }

  // ====== INICIALIZACIÓN ======

  /**
   * Inicializar página de Cajero
   */
  function init() {
    console.log("🚀 Página de Cajero inicializada");

    initEventListeners();

    // Establecer fecha actual por defecto
    const today = new Date().toISOString().split("T")[0];
    if (searchFecha) {
      searchFecha.value = today;
    }

    // Agregar estilos de animación
    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      
      @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
      }
      
      .spinner {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 3px solid rgba(1, 73, 138, 0.3);
        border-top-color: var(--cl-pri1);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      
      .highlight-value {
        background: #d4edda !important;
        color: #155724 !important;
        font-weight: 700 !important;
        font-size: 1.1rem !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Ejecutar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

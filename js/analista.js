// Analista de Sensores - Gestión de movimientos vmov_hev
(function () {
  "use strict";

  // ====== ELEMENTOS DEL DOM ======
  const searchForm = document.getElementById("searchForm");
  const searchPlaca = document.getElementById("searchPlaca");
  const searchFecha = document.getElementById("searchFecha");
  const searchRuta = document.getElementById("searchRuta");
  const btnLimpiarBusqueda = document.getElementById("btnLimpiarBusqueda");
  const btnListarTodos = document.getElementById("btnListarTodos");
  const btnAgregarMovimiento = document.getElementById("btnAgregarMovimiento");

  const resultsTableBody = document.getElementById("resultsTableBody");
  const resultsCount = document.getElementById("resultsCount");

  const modalEditarMovimiento = document.getElementById(
    "modalEditarMovimiento"
  );
  const formMovimiento = document.getElementById("formMovimiento");
  const modalTitulo = document.getElementById("modalTitulo");

  let movimientoEditando = null;
  let modoCreacion = false;

  // ====== FUNCIONES AUXILIARES ======

  /**
   * Formatear moneda
   */
  function formatCurrency(value) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value || 0);
  }

  /**
   * Formatear fecha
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

  /**
   * Mostrar notificación
   */
  function showNotification(message, type = "info") {
    // Reutilizar sistema de notificaciones existente o crear uno simple
    alert(message); // Temporal - mejorar después
    console.log(`[${type.toUpperCase()}] ${message}`);
  }

  /**
   * Calcular valor según fórmula: ((timbradas - dcto) * vpasaje) - (bonos * 3000)
   */
  function calcularValor() {
    const timbradas =
      parseFloat(document.getElementById("mov_timbradas").value) || 0;
    const vpasaje =
      parseFloat(document.getElementById("mov_vpasaje").value) || 0;
    const bonos = parseFloat(document.getElementById("mov_bonos").value) || 0;
    const dcto = parseFloat(document.getElementById("mov_dcto").value) || 0;

    const valor = (timbradas - dcto) * vpasaje - bonos * 3000;
    document.getElementById("mov_valor").value = formatCurrency(valor);

    return valor;
  }

  // ====== FUNCIONES DE MODAL ======

  /**
   * Abrir modal
   */
  function openModal(modal) {
    if (modal) {
      modal.style.display = "flex";
    }
  }

  /**
   * Cerrar modal
   */
  function closeModal(modal) {
    if (modal) {
      modal.style.display = "none";
    }
  }

  // ====== FUNCIONES DE BÚSQUEDA ======

  /**
   * Buscar movimientos
   */
  async function buscarMovimientos(event) {
    event.preventDefault();

    const placa = searchPlaca.value.trim();
    const fecha = searchFecha.value;
    const ruta = searchRuta.value.trim();

    if (!placa && !fecha && !ruta) {
      showNotification("Ingrese al menos un criterio de búsqueda", "warning");
      return;
    }

    try {
      console.log("🔍 Buscando con:", { placa, fecha, ruta });

      const filtros = { placa, fecha, ruta };
      const response = await vmovAPI.busquedaCombinada(filtros);

      if (!response.success) {
        throw new Error(response.message || "Error al buscar");
      }

      // La API devuelve {success: true, data: {data: [...]}}
      const movimientos = response.data?.data || response.data || [];
      renderResultados(movimientos);

      console.log("✅ Búsqueda exitosa:", movimientos.length, "resultados");
    } catch (error) {
      console.error("❌ Error en búsqueda:", error);
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="21" class="text-center" style="color: var(--cl-error);">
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
        <td colspan="21" class="text-center loading">
          Use los filtros para buscar movimientos
        </td>
      </tr>
    `;
    resultsCount.textContent = "0 resultados";
  }

  /**
   * Listar todos los movimientos
   */
  async function listarTodos() {
    try {
      console.log("📋 Listando todos los registros...");

      const response = await vmovAPI.listar();

      if (!response.success) {
        throw new Error(response.message || "Error al listar");
      }

      // La API devuelve {success: true, data: {data: [...]}}
      const movimientos = response.data?.data || response.data || [];
      renderResultados(movimientos);

      console.log("✅ Listado completo:", movimientos.length, "registros");
    } catch (error) {
      console.error("❌ Error al listar:", error);
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="21" class="text-center" style="color: var(--cl-error);">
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
  function renderResultados(datos) {
    // Validar que datos sea un array
    if (!Array.isArray(datos)) {
      console.error("❌ datos no es un array:", datos);
      datos = [];
    }

    resultsCount.textContent = `${datos.length} resultado${
      datos.length !== 1 ? "s" : ""
    }`;

    if (datos.length === 0) {
      resultsTableBody.innerHTML = `
        <tr>
          <td colspan="21" class="text-center">
            No se encontraron registros con los criterios especificados
          </td>
        </tr>
      `;
      return;
    }

    resultsTableBody.innerHTML = "";

    datos.forEach((mov) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${mov.cod_veh || "-"}</strong></td>
        <td>${formatFecha(mov.fecha) || "-"}</td>
        <td style="text-align: center; font-weight: 700; color: #28a745;">
          ${formatCurrency(mov.valor || 0)}
        </td>
        <td>${mov.cod_gru || "-"}</td>
        <td>${mov.cod_rut || "-"}</td>
        <td>${mov.tim_ini || "-"}</td>
        <td>${mov.tim_fin || "-"}</td>
        <td style="text-align: center;">${mov.viajes || 0}</td>
        <td style="text-align: center;">${mov.timbradas || 0}</td>
        <td>${formatCurrency(mov.bonos || 0)}</td>
        <td>${formatCurrency(mov.dcto || 0)}</td>
        <td>${formatCurrency(mov.transfer || 0)}</td>
        <td>${formatCurrency(mov.vpasaje || 0)}</td>
        <td>${mov.cod_epl || "-"}</td>
        <td>${mov.nit_afi || "-"}</td>
        <td style="text-align: center;">${mov.pasajeros || 0}</td>
        <td>${mov.cod_mvi || "-"}</td>
        <td>${mov.cod_pre || "-"}</td>
        <td style="text-align: center;">${mov.completo || "-"}</td>
        <td>${mov.empresa || "-"}</td>
        <td class="col-actions">
          <button 
            class="btn btn-sm btn-primary btn-editar" 
            data-movimiento='${JSON.stringify(mov)}'
            title="Editar registro"
          >
            ✏️
          </button>
        </td>
      `;
      resultsTableBody.appendChild(tr);
    });

    // Agregar event listeners a los botones de editar
    document.querySelectorAll(".btn-editar").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const movData = JSON.parse(
          e.currentTarget.getAttribute("data-movimiento")
        );
        abrirModalEdicion(movData);
      });
    });
  }

  // ====== FUNCIONES DE EDICIÓN/CREACIÓN ======

  /**
   * Abrir modal para crear nuevo movimiento
   */
  function abrirModalCreacion() {
    modoCreacion = true;
    movimientoEditando = null;
    modalTitulo.textContent = "Nuevo Registro";

    // Limpiar formulario
    formMovimiento.reset();
    document.getElementById("mov_id").value = "";

    // Establecer fecha actual
    const hoy = new Date().toISOString().split("T")[0];
    document.getElementById("mov_fecha").value = hoy;

    // Calcular valor inicial
    calcularValor();

    openModal(modalEditarMovimiento);
  }

  /**
   * Abrir modal para editar movimiento existente
   */
  function abrirModalEdicion(movimiento) {
    modoCreacion = false;
    movimientoEditando = movimiento;
    modalTitulo.textContent = "Editar Registro";

    // Llenar formulario con datos existentes
    document.getElementById("mov_id").value = movimiento.id || "";
    document.getElementById("mov_cod_veh").value = movimiento.cod_veh || "";
    document.getElementById("mov_fecha").value = movimiento.fecha || "";
    document.getElementById("mov_cod_gru").value = movimiento.cod_gru || "";
    document.getElementById("mov_cod_rut").value = movimiento.cod_rut || "";
    document.getElementById("mov_tim_ini").value = movimiento.tim_ini || "";
    document.getElementById("mov_tim_fin").value = movimiento.tim_fin || "";
    document.getElementById("mov_viajes").value = movimiento.viajes || 0;
    document.getElementById("mov_timbradas").value = movimiento.timbradas || 0;
    document.getElementById("mov_bonos").value = movimiento.bonos || 0;
    document.getElementById("mov_dcto").value = movimiento.dcto || 0;
    document.getElementById("mov_transfer").value = movimiento.transfer || 0;
    document.getElementById("mov_vpasaje").value = movimiento.vpasaje || 0;
    document.getElementById("mov_cod_epl").value = movimiento.cod_epl || "";
    document.getElementById("mov_nit_afi").value = movimiento.nit_afi || "";
    document.getElementById("mov_pasajeros").value = movimiento.pasajeros || 0;
    document.getElementById("mov_cod_mvi").value = movimiento.cod_mvi || "";
    document.getElementById("mov_cod_pre").value = movimiento.cod_pre || "";
    document.getElementById("mov_completo").value = movimiento.completo || "";
    document.getElementById("mov_empresa").value = movimiento.empresa || "";

    // Calcular valor
    calcularValor();

    openModal(modalEditarMovimiento);
  }

  /**
   * Guardar movimiento (crear o actualizar)
   */
  async function guardarMovimiento(event) {
    event.preventDefault();

    try {
      // Recopilar datos del formulario
      const movimientoData = {
        cod_veh: document.getElementById("mov_cod_veh").value.trim(),
        fecha: document.getElementById("mov_fecha").value,
        cod_gru: document.getElementById("mov_cod_gru").value.trim() || null,
        cod_rut: document.getElementById("mov_cod_rut").value.trim() || null,
        tim_ini: document.getElementById("mov_tim_ini").value || null,
        tim_fin: document.getElementById("mov_tim_fin").value || null,
        viajes: parseInt(document.getElementById("mov_viajes").value) || 0,
        timbradas:
          parseInt(document.getElementById("mov_timbradas").value) || 0,
        bonos: parseFloat(document.getElementById("mov_bonos").value) || 0,
        dcto: parseFloat(document.getElementById("mov_dcto").value) || 0,
        transfer:
          parseFloat(document.getElementById("mov_transfer").value) || 0,
        vpasaje: parseFloat(document.getElementById("mov_vpasaje").value) || 0,
        cod_epl: document.getElementById("mov_cod_epl").value.trim() || null,
        nit_afi: document.getElementById("mov_nit_afi").value.trim() || null,
        pasajeros:
          parseInt(document.getElementById("mov_pasajeros").value) || 0,
        cod_mvi: document.getElementById("mov_cod_mvi").value.trim() || null,
        cod_pre: document.getElementById("mov_cod_pre").value.trim() || null,
        completo: document.getElementById("mov_completo").value || null,
        empresa: document.getElementById("mov_empresa").value.trim() || null,
        valor: calcularValor(), // Valor calculado
      };

      // Validaciones básicas
      if (!movimientoData.cod_veh) {
        showNotification("La placa es requerida", "error");
        document.getElementById("mov_cod_veh").focus();
        return;
      }

      if (!movimientoData.fecha) {
        showNotification("La fecha es requerida", "error");
        document.getElementById("mov_fecha").focus();
        return;
      }

      console.log("📤 Datos a enviar:", movimientoData);

      let response;
      if (modoCreacion) {
        // Crear nuevo movimiento
        response = await vmovAPI.crear(movimientoData);
      } else {
        // Actualizar movimiento existente
        const id = document.getElementById("mov_id").value;
        response = await vmovAPI.actualizar(id, movimientoData);
      }

      console.log("📥 Respuesta:", response);

      if (response.success) {
        const accion = modoCreacion ? "creado" : "actualizado";
        showNotification(`✅ Registro ${accion} exitosamente`, "success");

        // Cerrar modal
        closeModal(modalEditarMovimiento);

        // Limpiar formulario
        formMovimiento.reset();
        movimientoEditando = null;

        // Recargar tabla
        listarTodos();
      } else {
        throw new Error(response.message || "Error al guardar registro");
      }
    } catch (error) {
      console.error("❌ Error al guardar:", error);
      showNotification(
        `Error al guardar registro: ${error.message}`,
        "error"
      );
    }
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

    if (btnAgregarMovimiento) {
      btnAgregarMovimiento.addEventListener("click", abrirModalCreacion);
    }

    // Modal
    if (formMovimiento) {
      formMovimiento.addEventListener("submit", guardarMovimiento);
    }

    // Cerrar modal
    document.querySelectorAll(".close-modal").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        closeModal(modalEditarMovimiento);
      });
    });

    // Calcular valor automáticamente cuando cambian los campos
    // Fórmula: ((timbradas - dcto) * vpasaje) - (bonos * 3000)
    ["mov_timbradas", "mov_vpasaje", "mov_bonos", "mov_dcto"].forEach(
      (fieldId) => {
        const field = document.getElementById(fieldId);
        if (field) {
          field.addEventListener("input", calcularValor);
        }
      }
    );
  }

  // ====== INICIALIZACIÓN ======
  document.addEventListener("DOMContentLoaded", () => {
    console.log("✅ Analista.js cargado correctamente");
    initEventListeners();
  });
})();

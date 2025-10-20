// Main JavaScript - Sistema de Abonos
(function () {
  "use strict";

  // ====== DATOS DE EJEMPLO PARA AUTOCOMPLETADO ======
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

  // ====== UTILIDADES ======
  function formatCurrency(value) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value);
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("es-CO", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  }

  function formatTime(date) {
    return new Intl.DateTimeFormat("es-CO", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }

  function showNotification(message, type = "info") {
    // Crear notificación
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
            position: fixed;
            top: 80px;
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
        `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // ====== DRAWER (Panel lateral) ======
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

  // ====== AUTOCOMPLETADO ======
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

  // ====== FORMULARIOS ======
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

      authForm.addEventListener("submit", (e) => {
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
        showNotification("Autorización guardada exitosamente", "success");

        // Agregar a ambas tablas
        addAuthorizationToTable(data);
        addToAbonosTable(data);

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

  // ====== TABLA DE AUTORIZACIONES ======
  function addAuthorizationToTable(data) {
    // Buscar específicamente la tabla de autorizaciones (primera card)
    const authSection = document.querySelector("section.card");
    const tbody = authSection?.querySelector("table.listabx tbody");
    if (!tbody) {
      console.error("No se encontró la tabla de autorizaciones");
      return;
    }

    const row = document.createElement("tr");
    // Mostrar el motivo de autorización (no la descripción)
    const motivoTexto = getMotivoText(data.motivo);

    row.innerHTML = `
            <td>${data.numInterno}</td>
            <td>${motivoTexto}</td>
            <td>${data.fecha}</td>
            <td>${data.hora}</td>
            <td class="col-actions">
                <button class="icon-btn" title="Eliminar autorización" data-ui="delete-auth">✕</button>
            </td>
        `;

    // Insertar al inicio de la tabla (el último agregado aparece arriba)
    tbody.insertBefore(row, tbody.firstChild);

    // Agregar evento de eliminación
    const deleteBtn = row.querySelector('[data-ui="delete-auth"]');
    deleteBtn.addEventListener("click", () => {
      if (confirm("¿Está seguro de eliminar esta autorización?")) {
        row.remove();
        showNotification("Autorización eliminada", "success");
      }
    });
  }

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

  // ====== TABLA DE ABONOS RECIBIDOS ======
  function addToAbonosTable(data) {
    // Buscar la segunda tabla (Abonos recibidos)
    const sections = document.querySelectorAll("section.card");
    const abonosSection = sections[1]; // Segunda card
    const tbody = abonosSection?.querySelector("table.listabx tbody");
    if (!tbody) {
      console.error("No se encontró la tabla de abonos recibidos");
      return;
    }

    const row = document.createElement("tr");
    // Mostrar el motivo de autorización (no la descripción)
    const motivoTexto = getMotivoText(data.motivo);

    // Buscar el valor del viaje del vehículo
    const vehiculo = vehiculosData.find(
      (v) => v.numInterno === data.numInterno
    );
    const valorViajeNum = vehiculo ? parseFloat(vehiculo.valorViaje) : 0;
    const valorPagoNum = parseFloat(data.valorPago) || 0;
    const faltanteNum = valorViajeNum - valorPagoNum;

    // Formatear valores como moneda
    const valorViaje = formatCurrency(valorViajeNum);
    const valorPago = formatCurrency(valorPagoNum);
    const faltante = formatCurrency(faltanteNum);

    row.innerHTML = `
            <td>${data.numInterno}</td>
            <td>${motivoTexto}</td>
            <td>${data.fecha}</td>
            <td>${data.hora}</td>
            <td>${data.conductorCedula || ""}</td>
            <td>${data.conductorNombre || ""}</td>
            <td>${valorViaje}</td>
            <td>${valorPago}</td>
            <td>${faltante}</td>
            <td>
                <input type="checkbox" aria-label="Egreso confirmado" />
            </td>
            <td class="col-actions">
                <button class="icon-btn" title="Editar" data-ui="edit-abono">✎</button>
                <button class="icon-btn" title="Eliminar" data-ui="delete-abono">✕</button>
            </td>
        `;

    // Insertar al inicio de la tabla
    tbody.insertBefore(row, tbody.firstChild);

    // Los eventos de eliminación, edición y checkbox se manejan mediante delegación
    // en las funciones initDeleteButtons() e initEgresoCheckboxes()

    // Recalcular totales
    calculateTotals();
  }

  // ====== BOTONES DE ACCIÓN ======
  function initDeleteButtons() {
    document.addEventListener("click", (e) => {
      // Eliminar autorización
      if (e.target.matches('[data-ui="delete-auth"]')) {
        const row = e.target.closest("tr");
        if (row && confirm("¿Está seguro de eliminar esta autorización?")) {
          const cells = row.querySelectorAll("td");
          const numInterno = cells[0]?.textContent;
          const fecha = cells[2]?.textContent;
          const hora = cells[3]?.textContent;

          // Eliminar también de la tabla de abonos recibidos
          deleteFromAbonosTable(numInterno, fecha, hora);

          row.remove();
          showNotification("Autorización eliminada", "success");
        }
      }

      // Eliminar abono
      if (e.target.matches('[data-ui="delete-abono"]')) {
        const row = e.target.closest("tr");
        if (row && confirm("¿Está seguro de eliminar este abono?")) {
          const cells = row.querySelectorAll("td");
          const numInterno = cells[0]?.textContent;
          const fecha = cells[2]?.textContent;
          const hora = cells[3]?.textContent;

          // Eliminar también de la tabla de autorizaciones
          deleteFromAuthTable(numInterno, fecha, hora);

          row.remove();
          calculateTotals(); // Recalcular totales después de eliminar
          showNotification("Abono eliminado", "success");
        }
      }

      // Editar abono
      if (e.target.matches('[data-ui="edit-abono"]')) {
        const row = e.target.closest("tr");
        if (row) {
          const cells = row.querySelectorAll("td");

          // Obtener el formulario de edición
          const editForm = document.getElementById("edit-abono-form");
          if (!editForm) return;

          // Limpiar valores previos y formatear
          const valorViaje = cells[6]?.textContent.replace(/[$.,]/g, "") || "0";
          const valorAbono = cells[7]?.textContent.replace(/[$.,]/g, "") || "0";
          const faltante = cells[8]?.textContent.replace(/[$.,]/g, "") || "0";

          // Llenar el formulario con los datos
          editForm.querySelector('[name="edit_num_interno"]').value =
            cells[0]?.textContent || "";
          editForm.querySelector('[name="edit_descripcion"]').value =
            cells[1]?.textContent || "";
          editForm.querySelector('[name="edit_fecha"]').value =
            cells[2]?.textContent || "";
          editForm.querySelector('[name="edit_hora"]').value =
            cells[3]?.textContent || "";
          editForm.querySelector('[name="edit_cedula"]').value =
            cells[4]?.textContent || "";
          editForm.querySelector('[name="edit_nombre"]').value =
            cells[5]?.textContent || "";
          editForm.querySelector('[name="edit_valor_viaje"]').value =
            valorViaje;
          editForm.querySelector('[name="edit_valor_abono"]').value =
            valorAbono;
          editForm.querySelector('[name="edit_faltante"]').value =
            formatCurrency(parseFloat(faltante));

          // Guardar referencia a la fila que se está editando
          editForm.dataset.editingRow = Array.from(
            row.parentNode.children
          ).indexOf(row);

          // Abrir el drawer de edición
          if (window.openEditDrawer) {
            window.openEditDrawer();
          }
        }
      }
    });
  }

  // ====== FUNCIONES AUXILIARES DE ELIMINACIÓN ======
  function deleteFromAuthTable(numInterno, fecha, hora) {
    const authSection = document.querySelector("section.card");
    const tbody = authSection?.querySelector("table.listabx tbody");
    if (!tbody) return;

    const rows = tbody.querySelectorAll("tr");
    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      const rowNumInterno = cells[0]?.textContent;
      const rowFecha = cells[2]?.textContent;
      const rowHora = cells[3]?.textContent;

      if (
        rowNumInterno === numInterno &&
        rowFecha === fecha &&
        rowHora === hora
      ) {
        row.remove();
      }
    });
  }

  function deleteFromAbonosTable(numInterno, fecha, hora) {
    const sections = document.querySelectorAll("section.card");
    const abonosSection = sections[1];
    const tbody = abonosSection?.querySelector("table.listabx tbody");
    if (!tbody) return;

    const rows = tbody.querySelectorAll("tr");
    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      const rowNumInterno = cells[0]?.textContent;
      const rowFecha = cells[2]?.textContent;
      const rowHora = cells[3]?.textContent;

      if (
        rowNumInterno === numInterno &&
        rowFecha === fecha &&
        rowHora === hora
      ) {
        row.remove();
      }
    });

    // Recalcular totales después de eliminar
    calculateTotals();
  }

  // ====== FILTROS DE FECHA ======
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

  // ====== FIRMA DIGITAL ======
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

  // ====== CHECKBOX DE EGRESO ======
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

  // ====== TOTALES AUTOMÁTICOS ======
  function calculateTotals() {
    // Buscar la tabla de abonos recibidos (segunda tabla)
    const sections = document.querySelectorAll("section.card");
    const abonosSection = sections[1];
    const table = abonosSection?.querySelector("table.listabx");
    if (!table) return;

    const rows = table.querySelectorAll("tbody tr");
    let totalAbonos = 0;
    let totalFaltante = 0;

    rows.forEach((row) => {
      const cells = row.querySelectorAll("td");
      // Columna 7: Valor abono (índice 7), Columna 8: Faltante (índice 8)
      if (cells.length >= 9) {
        const abono =
          parseFloat(cells[7].textContent.replace(/[$.,]/g, "")) || 0;
        const faltante =
          parseFloat(cells[8].textContent.replace(/[$.,]/g, "")) || 0;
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
  }

  // ====== ACTUALIZAR FECHA/HORA ACTUAL ======
  function updateCurrentDateTime() {
    const dateTimeElement = document.querySelector('[data-bind="fecha_hora"]');
    if (dateTimeElement) {
      const now = new Date();
      dateTimeElement.textContent = `${formatDate(now)} ${formatTime(now)}`;
    }
  }

  // ====== ANIMACIONES CSS ======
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

  // ====== INICIALIZACIÓN ======
  function init() {
    console.log("🚀 Sistema de Abonos inicializado");

    addAnimationStyles();
    initDrawer();
    initForms();
    initDeleteButtons();
    initFilters();
    initSignature();
    initEgresoCheckboxes();
    calculateTotals();
    updateCurrentDateTime();

    // Actualizar fecha/hora cada minuto
    setInterval(updateCurrentDateTime, 60000);

    showNotification("Sistema cargado correctamente", "success");
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

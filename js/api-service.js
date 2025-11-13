// API Service - Gestión de conexión con backend PHP
(function () {
  "use strict";

  // Configuración de la API
  const API_BASE_URL = "http://localhost:8000/php/api.php";

  // ====== FUNCIONES DE LA API ======

  /**
   * Realizar petición HTTP a la API
   * @param {string} action - Acción a realizar (listar, crear, actualizar, eliminar)
   * @param {string} method - Método HTTP (GET, POST, PUT, DELETE)
   * @param {object} data - Datos a enviar (opcional)
   * @param {object} params - Parámetros URL (opcional)
   * @returns {Promise} Promesa con la respuesta
   */
  async function apiRequest(action, method = "GET", data = null, params = {}) {
    try {
      // Construir URL con parámetros
      const url = new URL(API_BASE_URL);
      url.searchParams.append("action", action);

      // Agregar parámetros adicionales
      Object.keys(params).forEach((key) => {
        url.searchParams.append(key, params[key]);
      });

      const options = {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      // Agregar body si hay datos
      if (data && (method === "POST" || method === "PUT")) {
        options.body = JSON.stringify(data);
      }

      const response = await fetch(url.toString(), options);
      const result = await response.json();

      return result;
    } catch (error) {
      console.error("Error en petición API:", error);
      return {
        success: false,
        message: "Error de conexión con el servidor",
        data: null,
      };
    }
  }

  /**
   * Listar todos los abonos
   * @param {number} limit - Límite de registros (opcional)
   * @param {number} offset - Offset para paginación (opcional)
   * @returns {Promise} Lista de abonos
   */
  window.listarAbonos = async function (limit = 100, offset = 0) {
    return await apiRequest("listar", "GET", null, { limit, offset });
  };

  /**
   * Crear un nuevo abono
   * @param {object} abono - Datos del abono
   * @returns {Promise} Resultado de la operación
   */
  window.crearAbono = async function (abono) {
    // Validar datos requeridos
    if (!abono.cedula_emp || !abono.fecha || !abono.viajes) {
      return {
        success: false,
        message: "Faltan datos requeridos: cedula_emp, fecha, viajes",
      };
    }

    return await apiRequest("crear", "POST", abono);
  };

  /**
   * Actualizar un abono existente
   * @param {number} id - ID del abono
   * @param {object} datos - Datos a actualizar
   * @returns {Promise} Resultado de la operación
   */
  window.actualizarAbono = async function (id, datos) {
    datos.id = id;
    return await apiRequest("actualizar", "POST", datos);
  };

  /**
   * Eliminar un abono
   * @param {number} id - ID del abono a eliminar
   * @returns {Promise} Resultado de la operación
   */
  window.eliminarAbono = async function (id) {
    return await apiRequest("eliminar", "DELETE", null, { id });
  };

  /**
   * Buscar un abono por ID
   * @param {number} id - ID del abono
   * @returns {Promise} Datos del abono
   */
  window.buscarAbono = async function (id) {
    return await apiRequest("buscar", "GET", null, { id });
  };

  /**
   * Listar abonos por fecha
   * @param {string} fecha - Fecha en formato YYYY-MM-DD
   * @returns {Promise} Lista de abonos
   */
  window.listarAbonosPorFecha = async function (fecha) {
    return await apiRequest("listar_por_fecha", "GET", null, { fecha });
  };

  /**
   * Verificar si ya existe un abono para un empleado en una fecha
   * @param {number} cedula_emp - Cédula del empleado
   * @param {string} fecha - Fecha en formato YYYY-MM-DD
   * @returns {Promise} Resultado con existe: true/false
   */
  window.verificarAbonoExistente = async function (cedula_emp, fecha) {
    return await apiRequest("verificar_abono", "GET", null, {
      cedula_emp,
      fecha,
    });
  };

  // ====== FUNCIONES DE CONVERSIÓN ======

  /**
   * Convertir datos del formulario al formato de la API
   * @param {object} formData - Datos del formulario
   * @returns {object} Datos en formato API
   */
  window.convertirFormularioAAPI = function (formData) {
    // Esta función convierte los datos del formulario actual
    // al formato que espera la tabla caja_abonos

    // Extraer cédula del conductor (quitar puntos y comas)
    const cedula = formData.conductorCedula
      ? parseInt(formData.conductorCedula.replace(/[.,]/g, ""))
      : null;

    // Calcular el saldo (valor viaje - valor pago)
    const valorViaje = parseFloat(formData.valorViaje) || 0;
    const valorPago = parseFloat(formData.valorPago) || 0;
    const saldo = valorViaje - valorPago;

    // Determinar tipo de abono (0 = normal, 1 = manual)
    // Si es "Otro" motivo, considerarlo manual (1), sino normal (0)
    const abono = formData.motivo === "otro" ? 1 : 0;

    // Combinar descripción y motivo en observación
    const motivoTexto = getMotivoText(formData.motivo);
    const observacion = formData.descripcion
      ? `${motivoTexto} - ${formData.descripcion}`
      : motivoTexto;

    // Número de viaje (por defecto 1, o incrementar según lógica)
    const viajes = 1; // TODO: Implementar lógica de conteo de viajes

    return {
      cedula_emp: cedula,
      fecha: formData.fecha,
      viajes: viajes,
      saldo: saldo,
      abono: abono,
      observacion: observacion,
    };
  };

  /**
   * Convertir datos de la API al formato del formulario
   * @param {object} apiData - Datos de la API
   * @returns {object} Datos en formato formulario
   */
  window.convertirAPIAFormulario = function (apiData) {
    // Formatear cédula con puntos
    const cedulaFormateada = apiData.cedula_emp
      ? apiData.cedula_emp.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
      : "";

    return {
      id: apiData.id,
      cedula: cedulaFormateada,
      fecha: apiData.fecha,
      viajes: apiData.viajes,
      saldo: apiData.saldo,
      abono: apiData.abono,
      observacion: apiData.observacion,
    };
  };

  // Helper para obtener texto del motivo (debe estar disponible en main.js)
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

  console.log("✅ API Service cargado correctamente");
})();

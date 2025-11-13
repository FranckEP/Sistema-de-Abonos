/**
 * API Service para vmov_hev
 * Servicio para consumir la API REST de registros de vehículos
 */

const API_VMOV_BASE_URL = "http://localhost:8000/php/api_vmov.php";

/**
 * Realizar petición HTTP genérica
 */
async function fetchAPI(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Error en fetchAPI:", error);
    throw error;
  }
}

/**
 * API de Registros de Vehículos (vmov_hev)
 */
const vmovAPI = {
  /**
   * Listar todos los registros con paginación
   */
  async listar(page = 1, limit = 50) {
    const url = `${API_VMOV_BASE_URL}?action=listar&page=${page}&limit=${limit}`;
    return await fetchAPI(url);
  },

  /**
   * Buscar registro por ID
   */
  async buscarPorId(id) {
    const url = `${API_VMOV_BASE_URL}?action=buscar&id=${id}`;
    return await fetchAPI(url);
  },

  /**
   * Buscar por placa
   */
  async buscarPorPlaca(placa) {
    const url = `${API_VMOV_BASE_URL}?action=buscar_placa&placa=${encodeURIComponent(
      placa
    )}`;
    return await fetchAPI(url);
  },

  /**
   * Buscar por fecha
   */
  async buscarPorFecha(fecha) {
    const url = `${API_VMOV_BASE_URL}?action=buscar_fecha&fecha=${fecha}`;
    return await fetchAPI(url);
  },

  /**
   * Buscar por código de ruta
   */
  async buscarPorRuta(codRuta) {
    const url = `${API_VMOV_BASE_URL}?action=buscar_ruta&ruta=${encodeURIComponent(
      codRuta
    )}`;
    return await fetchAPI(url);
  },

  /**
   * Crear nuevo registro
   * El valor se calcula automáticamente en el backend
   */
  async crear(movimiento) {
    const url = `${API_VMOV_BASE_URL}?action=crear`;
    return await fetchAPI(url, {
      method: "POST",
      body: JSON.stringify(movimiento),
    });
  },

  /**
   * Actualizar registro existente
   * El valor se recalcula automáticamente en el backend
   */
  async actualizar(id, movimiento) {
    const url = `${API_VMOV_BASE_URL}?action=actualizar&id=${id}`;
    return await fetchAPI(url, {
      method: "PUT",
      body: JSON.stringify(movimiento),
    });
  },

  /**
   * Eliminar registro
   */
  async eliminar(id) {
    const url = `${API_VMOV_BASE_URL}?action=eliminar&id=${id}`;
    return await fetchAPI(url, {
      method: "DELETE",
    });
  },

  /**
   * Obtener estadísticas generales
   */
  async estadisticas() {
    const url = `${API_VMOV_BASE_URL}?action=estadisticas`;
    return await fetchAPI(url);
  },

  /**
   * Búsqueda combinada (placa, fecha y ruta)
   */
  async busquedaCombinada(filtros) {
    const { placa, fecha, ruta } = filtros;

    // Si hay placa, buscar por placa
    if (placa && placa.trim() !== "") {
      return await this.buscarPorPlaca(placa);
    }

    // Si hay fecha, buscar por fecha
    if (fecha && fecha.trim() !== "") {
      return await this.buscarPorFecha(fecha);
    }

    // Si hay ruta, buscar por ruta
    if (ruta && ruta.trim() !== "") {
      return await this.buscarPorRuta(ruta);
    }

    // Si no hay filtros, listar todos
    return await this.listar();
  },
};

/**
 * API Dashboard - Estadísticas de caja_abonos
 */
const dashboardAPI = {
  /**
   * Obtener estadísticas para el dashboard
   */
  async obtenerEstadisticas() {
    const url = "http://localhost:8000/php/api.php?action=estadisticas";
    return await fetchAPI(url);
  },

  /**
   * Obtener últimos abonos
   */
  async obtenerUltimosAbonos(limit = 10) {
    const url = `http://localhost:8000/php/api.php?action=listar&limit=${limit}&page=1`;
    return await fetchAPI(url);
  },
};

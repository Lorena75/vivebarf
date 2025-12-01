import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminPanel.css';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [agendaData, setAgendaData] = useState({ view: 'day', date: new Date(), appointments: [] });
  const [agendaView, setAgendaView] = useState('day');
  const [agendaDate, setAgendaDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [ingredientsItems, setIngredientsItems] = useState([]);
  const [deliveredReportItems, setDeliveredReportItems] = useState([]);
  const [reportFilters, setReportFilters] = useState({ dateFrom: '', dateTo: '' });
  const [loading, setLoading] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [showEditOrderModal, setShowEditOrderModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [statusReportFilters, setStatusReportFilters] = useState({
    dateFrom: '',
    dateTo: '',
    estado: 'all'
  });
  const [statusReportItems, setStatusReportItems] = useState([]);

  const [productForm, setProductForm] = useState({
    nombre: '',
    descripcion: '',
    categoria: 'Viandas',
    precio: '',
    stock: '',
    unidadMedida: 'kg',
    especificaciones: {
      pesoMinimo: '',
      pesoMaximo: '',
      edadMinima: '',
      especies: []
    }
  });

  const [appointmentForm, setAppointmentForm] = useState({
    fechaAsignada: '',
    notasInternas: '',
    precioEstimado: ''
  });

  const [userForm, setUserForm] = useState({
    nombre: '',
    email: '',
    password: '',
    tipoPermiso: 'Cliente'
  });
  const [userFormError, setUserFormError] = useState('');

  const [searchHistory, setSearchHistory] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [editingHistory, setEditingHistory] = useState(null);
  const [historyForm, setHistoryForm] = useState({
    mascotaNombre: '',
    mascotaEspecie: 'Canino',
    mascotaRaza: '',
    mascotaEdad: '',
    mascotaPeso: '',
    propietarioNombre: '',
    propietarioEmail: '',
    propietarioTelefono: '',
    fechaConsulta: new Date().toISOString().split('T')[0],
    tipoConsulta: 'Consulta General',
    motivoConsulta: '',
    temperatura: '',
    frecuenciaCardiaca: '',
    frecuenciaRespiratoria: '',
    condicionCorporal: '',
    diagnostico: '',
    tratamiento: '',
    medicamentos: [],
    observaciones: '',
    proximaCita: '',
    veterinarioNombre: ''
  });

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
  };

  // Cargar datos según la pestaña activa
  useEffect(() => {
    switch (activeTab) {
      case 'dashboard':
        fetchDashboardData();
        break;
      case 'orders':
        fetchOrders();
        break;
      case 'products':
        fetchProducts();
        break;
      case 'users':
        fetchUsers();
        break;
      case 'turnos':
        fetchAppointments();
        break;
      case 'historia':
        fetchMedicalHistory();
        break;
      case 'agenda':
        fetchAgenda();
        break;
      case 'ingredients':
        fetchIngredients();
        break;
      case 'reports':
        fetchDeliveredReports();
        break;
      default:
        break;
    }
  }, [activeTab]);

  // Actualizar filtros cuando cambian
  useEffect(() => {
    if (activeTab === 'turnos') {
      fetchAppointments();
    }
  }, [filterStatus, filterDate]);

  // Actualizar agenda cuando cambian vista o fecha y la pestaña activa es Agenda
  useEffect(() => {
    if (activeTab === 'agenda') {
      fetchAgenda();
    }
  }, [agendaView, agendaDate, activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/dashboard`, getAuthHeaders());
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/orders`, getAuthHeaders());
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/users`, getAuthHeaders());
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/appointments`;
      const params = new URLSearchParams();
      if (filterStatus && filterStatus !== 'all') params.append('estado', filterStatus);
      if (filterDate) params.append('fecha', filterDate);
      if (params.toString()) url += `?${params.toString()}`;
      
      const response = await axios.get(url);
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicalHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/medical-history`, getAuthHeaders());
      setMedicalHistory(response.data.histories || []);
    } catch (error) {
      console.error('Error fetching medical history:', error);
      setMedicalHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgenda = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('view', agendaView);
      if (agendaDate) params.append('date', agendaDate);
      const response = await axios.get(`${API_BASE_URL}/admin/agenda?${params.toString()}`, getAuthHeaders());
      setAgendaData(response.data || { view: agendaView, date: new Date(), appointments: [] });
    } catch (error) {
      console.error('Error fetching agenda:', error);
      setAgendaData({ view: agendaView, date: new Date(), appointments: [] });
    } finally {
      setLoading(false);
    }
  };

  const fetchIngredients = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/ingredients`, getAuthHeaders());
      setIngredientsItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching ingredients list:', error);
      setIngredientsItems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveredReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (reportFilters.dateFrom) params.append('dateFrom', reportFilters.dateFrom);
      if (reportFilters.dateTo) params.append('dateTo', reportFilters.dateTo);
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await axios.get(`${API_BASE_URL}/admin/reports/delivered-orders${query}`, getAuthHeaders());
      setDeliveredReportItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching delivered orders report:', error);
      setDeliveredReportItems([]);
    } finally {
      setLoading(false);
    }
  };
    const fetchStatusReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusReportFilters.dateFrom) params.append('dateFrom', statusReportFilters.dateFrom);
      if (statusReportFilters.dateTo) params.append('dateTo', statusReportFilters.dateTo);
      if (statusReportFilters.estado && statusReportFilters.estado !== 'all') {
        params.append('estado', statusReportFilters.estado);
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await axios.get(
        `${API_BASE_URL}/admin/reports/orders-status${query}`,
        getAuthHeaders()
      );
      setStatusReportItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching status orders report:', error);
      setStatusReportItems([]);
    } finally {
      setLoading(false);
    }
  };

  const confirmOrder = async (orderId) => {
    try {
      await axios.put(`${API_BASE_URL}/admin/orders/${orderId}/confirm`, {}, getAuthHeaders());
      alert('Pedido confirmado exitosamente');
      fetchOrders();
      fetchDashboardData();
    } catch (error) {
      console.error('Error confirmando pedido:', error);
      alert('Error confirmando pedido');
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = {
        ...productForm,
        precio: parseFloat(productForm.precio),
        stock: parseInt(productForm.stock),
        especificaciones: {
          ...productForm.especificaciones,
          pesoMinimo: productForm.especificaciones.pesoMinimo ? parseFloat(productForm.especificaciones.pesoMinimo) : undefined,
          pesoMaximo: productForm.especificaciones.pesoMaximo ? parseFloat(productForm.especificaciones.pesoMaximo) : undefined,
          edadMinima: productForm.especificaciones.edadMinima ? parseFloat(productForm.especificaciones.edadMinima) : undefined
        }
      };

      if (editingProduct) {
        await axios.put(`${API_BASE_URL}/admin/products/${editingProduct._id}`, formDataToSend, getAuthHeaders());
        alert('Producto actualizado exitosamente');
      } else {
        await axios.post(`${API_BASE_URL}/admin/products`, formDataToSend, getAuthHeaders());
        alert('Producto creado exitosamente');
      }
      setShowProductModal(false);
      resetProductForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Error guardando producto: ' + (error.response?.data?.message || error.message));
    }
  };
  const runDepletionReminders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/admin/run-depletion-reminders`,
        getAuthHeaders()
      );
      alert(response.data?.message || 'Recordatorios procesados correctamente');
    } catch (error) {
      console.error('Error processing depletion reminders:', error);
      alert('Error procesando recordatorios de viandas');
    } finally {
      setLoading(false);
    }
  };
  const editProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      nombre: product.nombre,
      descripcion: product.descripcion,
      categoria: product.categoria,
      precio: product.precio.toString(),
      stock: product.stock.toString(),
      unidadMedida: product.unidadMedida,
      especificaciones: {
        pesoMinimo: product.especificaciones?.pesoMinimo?.toString() || '',
        pesoMaximo: product.especificaciones?.pesoMaximo?.toString() || '',
        edadMinima: product.especificaciones?.edadMinima?.toString() || '',
        especies: product.especificaciones?.especies || []
      }
    });
    setShowProductModal(true);
  };

  const deactivateProduct = async (productId) => {
    if (window.confirm('¿Está seguro de que desea desactivar este producto?')) {
      try {
        await axios.delete(`${API_BASE_URL}/admin/products/${productId}`, getAuthHeaders());
        alert('Producto desactivado exitosamente');
        fetchProducts();
      } catch (error) {
        console.error('Error deactivating product:', error);
        alert('Error desactivando producto');
      }
    }
  };

  const resetProductForm = () => {
    setProductForm({
      nombre: '',
      descripcion: '',
      categoria: 'Viandas',
      precio: '',
      stock: '',
      unidadMedida: 'kg',
      especificaciones: {
        pesoMinimo: '',
        pesoMaximo: '',
        edadMinima: '',
        especies: []
      }
    });
    setEditingProduct(null);
  };

  const confirmAppointment = async (appointmentId) => {
    try {
      await axios.put(`${API_BASE_URL}/admin/appointments/${appointmentId}/confirm`, appointmentForm, getAuthHeaders());
      setShowAppointmentModal(false);
      resetAppointmentForm();
      fetchAppointments();
      fetchDashboardData();
      alert('Turno confirmado exitosamente');
    } catch (error) {
      console.error('Error confirming appointment:', error);
      alert('Error confirmando turno');
    }
  };

  const completeAppointment = async (appointmentId, notas) => {
    try {
      await axios.put(`${API_BASE_URL}/admin/appointments/${appointmentId}/complete`, { notasInternas: notas }, getAuthHeaders());
      fetchAppointments();
      alert('Turno completado exitosamente');
    } catch (error) {
      console.error('Error completing appointment:', error);
      alert('Error completando turno');
    }
  };

  const cancelAppointment = async (appointmentId, motivo) => {
    if (window.confirm('¿Está seguro de que desea cancelar este turno?')) {
      try {
        await axios.put(`${API_BASE_URL}/admin/appointments/${appointmentId}/cancel`, { motivo }, getAuthHeaders());
        fetchAppointments();
        alert('Turno cancelado exitosamente');
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Error cancelando turno');
      }
    }
  };

  const resetAppointmentForm = () => {
    setAppointmentForm({
      fechaAsignada: '',
      notasInternas: '',
      precioEstimado: ''
    });
    setEditingAppointment(null);
  };

  const openConfirmModal = (appointment) => {
    setEditingAppointment(appointment);
    setShowAppointmentModal(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('es-AR');
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pendiente: { class: 'status-pending', text: 'Pendiente', icon: '⏳' },
      confirmado: { class: 'status-confirmed', text: 'Confirmado', icon: '✔️' },
      completado: { class: 'status-completed', text: 'Completado', icon: '✔️' },
      cancelado: { class: 'status-cancelled', text: 'Cancelado', icon: '✖' },
      entregado: { class: 'status-delivered', text: 'Entregado', icon: '📦' }
    };
    
    const config = statusConfig[status] || { class: 'status-pending', text: status, icon: '' };
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon && <span className="status-icon">{config.icon}</span>}
        {config.text}
      </span>
    );
  };

  // Filtrar pedidos: por defecto ocultar solo los entregados (confirmados siguen visibles)
  const filteredOrders = orders.filter(order => {
    if (filterStatus === 'all') {
      return order.estado !== 'entregado';
    }
    return order.estado === filterStatus;
  });

  const markAsDelivered = async (orderId) => {
    try {
      await axios.put(`${API_BASE_URL}/admin/orders/${orderId}/deliver`, {}, getAuthHeaders());
      alert('Pedido marcado como entregado');
      fetchOrders();
      fetchDashboardData();
    } catch (error) {
      console.error('Error marcando como entregado:', error);
      alert('Error marcando como entregado');
    }
  };

  const editOrder = (order) => {
    setEditingOrder(order);
    setShowEditOrderModal(true);
  };

  const handleOrderUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/admin/orders/${editingOrder._id}/edit`, {
        datosCliente: {
          nombreCompleto: editingOrder.datosCliente?.nombreCompleto,
          telefono: editingOrder.datosCliente?.telefono,
          email: editingOrder.datosCliente?.email
        },
        datosMascota: {
          nombre: editingOrder.datosMascota?.nombre,
          especie: editingOrder.datosMascota?.especie,
          peso: editingOrder.datosMascota?.peso
        },
        cantidadViandas: editingOrder.cantidadViandas,
        pesoTotal: editingOrder.pesoTotal,
        costoTotal: editingOrder.costoTotal,
        ingredientes: editingOrder.ingredientes,
        condicionCorporal: editingOrder.condicionCorporal
      }, getAuthHeaders());

      fetchOrders();
      setEditingOrder(null);
      setShowEditOrderModal(false);
      alert('Pedido actualizado exitosamente');
    } catch (error) {
      console.error('Error actualizando pedido:', error);
      alert('Error actualizando pedido');
    }
  };
  // Funciones de Historia Clínica
  const createMedicalHistory = () => {
    setEditingHistory(null);
    setHistoryForm({
      mascotaNombre: '',
      mascotaEspecie: 'Canino',
      mascotaRaza: '',
      mascotaEdad: '',
      mascotaPeso: '',
      propietarioNombre: '',
      propietarioEmail: '',
      propietarioTelefono: '',
      fechaConsulta: new Date().toISOString().split('T')[0],
      tipoConsulta: 'Consulta General',
      motivoConsulta: '',
      temperatura: '',
      frecuenciaCardiaca: '',
      frecuenciaRespiratoria: '',
      condicionCorporal: '',
      diagnostico: '',
      tratamiento: '',
      medicamentos: [],
      observaciones: '',
      proximaCita: '',
      veterinarioNombre: ''
    });
    setShowHistoryModal(true);
  };

  const editMedicalHistory = (history) => {
    setEditingHistory(history);
    setHistoryForm({
      mascotaNombre: history.mascotaNombre || '',
      mascotaEspecie: history.mascotaEspecie || 'Canino',
      mascotaRaza: history.mascotaRaza || '',
      mascotaEdad: history.mascotaEdad || '',
      mascotaPeso: history.mascotaPeso || '',
      propietarioNombre: history.propietarioNombre || '',
      propietarioEmail: history.propietarioEmail || '',
      propietarioTelefono: history.propietarioTelefono || '',
      fechaConsulta: history.fechaConsulta ? new Date(history.fechaConsulta).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      tipoConsulta: history.tipoConsulta || 'Consulta General',
      motivoConsulta: history.motivoConsulta || '',
      temperatura: history.temperatura || '',
      frecuenciaCardiaca: history.frecuenciaCardiaca || '',
      frecuenciaRespiratoria: history.frecuenciaRespiratoria || '',
      condicionCorporal: history.condicionCorporal || '',
      diagnostico: history.diagnostico || '',
      tratamiento: history.tratamiento || '',
      medicamentos: history.medicamentos || [],
      observaciones: history.observaciones || '',
      proximaCita: history.proximaCita ? new Date(history.proximaCita).toISOString().split('T')[0] : '',
      veterinarioNombre: history.veterinarioNombre || ''
    });
    setShowHistoryModal(true);
  };

  const handleHistorySubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingHistory) {
        await axios.put(`${API_BASE_URL}/medical-history/${editingHistory._id}`, historyForm, getAuthHeaders());
        alert('Historia clínica actualizada exitosamente');
      } else {
        await axios.post(`${API_BASE_URL}/medical-history`, historyForm, getAuthHeaders());
        alert('Historia clínica creada exitosamente');
      }
      setShowHistoryModal(false);
      fetchMedicalHistory();
    } catch (error) {
      console.error('Error guardando historia clínica:', error);
      alert('Error guardando historia clínica: ' + (error.response?.data?.message || error.message));
    }
  };

  const deleteMedicalHistory = async (id) => {
    if (window.confirm('¿Está seguro de eliminar esta historia clínica?')) {
      try {
        await axios.delete(`${API_BASE_URL}/medical-history/${id}`, getAuthHeaders());
        alert('Historia clínica eliminada exitosamente');
        fetchMedicalHistory();
      } catch (error) {
        console.error('Error eliminando historia clínica:', error);
        alert('Error eliminando historia clínica');
      }
    }
  };

  const filteredMedicalHistory = medicalHistory.filter(history => {
    if (!searchHistory) return true;
    const search = searchHistory.toLowerCase();
    return (
      history.mascotaNombre?.toLowerCase().includes(search) ||
      history.propietarioNombre?.toLowerCase().includes(search) ||
      history.tipoConsulta?.toLowerCase().includes(search)
    );
  });
  const resetUserForm = () => {
    setUserForm({
      nombre: '',
      email: '',
      password: '',
      tipoPermiso: 'Cliente'
    });
    setEditingUser(null);
  };

  // Función para editar usuario
  const editUser = (user) => {
    setEditingUser(user);
    setUserForm({
      nombre: user.nombreCompleto,
      email: user.email,
      tipoPermiso: user.tipoPermiso
    });
    setShowEditUserModal(true);
  };

  // Función para actualizar usuario
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setUserFormError('');
    // Validación de contraseña mínima al crear nuevo usuario
    if (!editingUser && userForm.password && userForm.password.length < 6) {
      setUserFormError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      if (editingUser) {
        await axios.put(`${API_BASE_URL}/admin/users/${editingUser._id}`, {
          nombreCompleto: userForm.nombre,
          email: userForm.email,
          tipoPermiso: userForm.tipoPermiso
        }, getAuthHeaders());

        alert('Usuario actualizado exitosamente');
      } else {
        await axios.post(`${API_BASE_URL}/admin/users`, {
          nombreCompleto: userForm.nombre,
          email: userForm.email,
          password: userForm.password || 'Cliente01',
          tipoPermiso: userForm.tipoPermiso
        }, getAuthHeaders());

        alert('Usuario creado exitosamente');
      }

      setShowEditUserModal(false);
      resetUserForm();
      fetchUsers();
    } catch (error) {
      console.error('Error guardando usuario:', error);
      alert('Error guardando usuario');
    }
  };


  const renderDashboard = () => (
  
    <div className="dashboard-content">
      <div className="section-header">
        <h2>Dashboard</h2>
        <button
          className="btn btn-secondary"
          onClick={runDepletionReminders}
        >
          Ejecutar recordatorios de viandas (semana próxima)
        </button>
      </div>
      {loading ? (
        <div className="loading-spinner">Cargando estadísticas...</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Pedidos</h3>
              <div className="stat-number">{dashboardData.summary?.totalOrders || 0}</div>
              <div className="stat-details">
                <span>Pendientes: {dashboardData.summary?.pendingOrders || 0}</span>
                <span>Confirmados: {dashboardData.summary?.confirmedOrders || 0}</span>
              </div>
            </div>
            <div className="stat-card">
              <h3>Turnos</h3>
              <div className="stat-number">{dashboardData.summary?.totalAppointments || 0}</div>
              <div className="stat-details">
                <span>Pendientes: {dashboardData.summary?.pendingAppointments || 0}</span>
                <span>Confirmados: {dashboardData.summary?.confirmedAppointments || 0}</span>
              </div>
            </div>
            <div className="stat-card">
              <h3>Productos</h3>
              <div className="stat-number">{dashboardData.summary?.totalProducts || 0}</div>
              <div className="stat-details">
                <span>Activos</span>
              </div>
            </div>
            <div className="stat-card">
              <h3>Usuarios</h3>
              <div className="stat-number">{dashboardData.summary?.totalUsers || 0}</div>
              <div className="stat-details">
                <span>Registrados</span>
              </div>
            </div>
          </div>

          {dashboardData.charts?.monthlyOrders && (
            <div className="chart-section">
              <h3>Pedidos por Mes</h3>
              <div className="simple-chart">
                {dashboardData.charts.monthlyOrders.map((item, index) => (
                  <div key={index} className="chart-bar">
                    <div className="bar-label">{item._id.month}/{item._id.year}</div>
                    <div className="bar" style={{ height: `${(item.count / Math.max(...dashboardData.charts.monthlyOrders.map(i => i.count))) * 100}px` }}>
                      <span className="bar-value">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dashboardData.charts?.topConsultations && dashboardData.charts.topConsultations.length > 0 && (
            <div className="chart-section">
              <h3>Tipos de Consulta Más Frecuentes</h3>
              <div className="consultation-stats">
                {dashboardData.charts.topConsultations.map((item, index) => (
                  <div key={index} className="consultation-item">
                    <span className="consultation-type">{item._id}</span>
                    <span className="consultation-count">{item.count} consultas</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {dashboardData.metrics?.avgResponseTime > 0 && (
            <div className="metrics-section">
              <h3>Métricas</h3>
              <div className="metric-item">
                <span>Tiempo promedio de respuesta a turnos:</span>
                <span className="metric-value">{dashboardData.metrics.avgResponseTime.toFixed(1)} días</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderOrders = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando pedidos...</p>
        </div>
      );
    }

    return (
      <div className="orders-content">
        <div className="section-header">
          <h2>Gestión de Pedidos</h2>
          <div className="filter-controls">
            <div className="filter-buttons">
              <button 
                className={`btn ${filterStatus === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus('all')}
              >
                Todos ({orders.length})
              </button>
              <button 
                className={`btn ${filterStatus === 'pendiente' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus('pendiente')}
              >
                Pendientes ({orders.filter(o => o.estado === 'pendiente').length})
              </button>
              <button 
                className={`btn ${filterStatus === 'confirmado' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus('confirmado')}
              >
                Confirmados ({orders.filter(o => o.estado === 'confirmado').length})
              </button>
              <button 
                className={`btn ${filterStatus === 'entregado' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus('entregado')}
              >
                Entregados ({orders.filter(o => o.estado === 'entregado').length})
              </button>
            </div>
          </div>
        </div>

        <div className="orders-grid">
          {filteredOrders.length === 0 ? (
            <div className="empty-state">
              <h3>No hay pedidos</h3>
              <p>No se encontraron pedidos con los filtros seleccionados</p>
            </div>
          ) : (
            filteredOrders.map(order => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <h4>Pedido #{order._id.slice(-6)}</h4>
                  <span className={`status ${order.estado}`}>
                    {order.estado}
                  </span>
                </div>
                <div className="order-details">
                  <div className="order-row">
                    <span><strong>Cliente:</strong> {order.datosCliente?.nombreCompleto}</span>
                    <span><strong>Teléfono:</strong> {order.datosCliente?.telefono}</span>
                  </div>
                  <div className="order-row">
                    <span><strong>Mascota:</strong> {order.datosMascota?.nombre} ({order.datosMascota?.especie})</span>
                    <span><strong>Peso:</strong> {order.datosMascota?.peso} kg</span>
                  </div>
                  <div className="order-row">
                    <span><strong>Condición:</strong> {order.condicionCorporal}</span>
                    <span><strong>Total Viandas:</strong> {order.cantidadViandas} kg</span>
                  </div>
                  <div className="order-row">
                    <span><strong>Costo Total:</strong> ${order.costoTotal}</span>
                    <span><strong>Fecha:</strong> {formatDate(order.createdAt)}</span>
                  </div>
                  {order.fechaConfirmacion && (
                    <div className="order-row">
                      <span><strong>Confirmado:</strong> {formatDate(order.fechaConfirmacion)}</span>
                    </div>
                  )}
                </div>
                <div className="order-actions">
                  {order.estado === 'pendiente' && (
                    <>
                      <button 
                        className="btn btn-success btn-sm"
                        onClick={() => confirmOrder(order._id)}
                      >
                        ✅ Confirmar
                      </button>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => editOrder(order)}
                      >
                        ✏️ Editar
                      </button>
                    </>
                  )}
                  {order.estado === 'confirmado' && (
                    <button 
                      className="btn btn-info btn-sm"
                      onClick={() => markAsDelivered(order._id)}
                    >
                      📦 Marcar Entregado
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // Filtrar turnos: por defecto no mostrar confirmados (se ven en Agenda)
  const filteredAppointments = appointments.filter(appointment => {
    if (filterStatus === 'all') {
      return appointment.estado !== 'confirmado';
    }
    return appointment.estado === filterStatus;
  });

  const renderTurnos = () => (
    <div className="turnos-content">
      <div className="section-header">
        <h2>Gestión de Turnos</h2>
        <div className="filters">
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendientes</option>
            <option value="confirmado">Confirmados</option>
            <option value="completado">Completados</option>
            <option value="cancelado">Cancelados</option>
          </select>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="filter-date"
          />
          <button onClick={fetchAppointments} className="btn-refresh">
            Actualizar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Cargando turnos...</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <p>No hay turnos registrados</p>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map(appointment => (
            <div key={appointment._id} className="appointment-card">
              <div className="appointment-header">
                <div className="appointment-client">
                  <strong>{appointment.datosCliente.nombreCompleto}</strong>
                  <span className="appointment-pet">{appointment.datosMascota.nombre} - {appointment.datosMascota.especie}</span>
                </div>
                {getStatusBadge(appointment.estado)}
              </div>
              
              <div className="appointment-details">
                <div className="detail-row">
                  <span className="detail-label">Tipo:</span>
                  <span>{appointment.tipoConsulta}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Solicitud:</span>
                  <span>{formatDateTime(appointment.fechaSolicitud)}</span>
                </div>
                {appointment.fechaAsignada && (
                  <div className="detail-row">
                    <span className="detail-label">Asignado:</span>
                    <span>{formatDateTime(appointment.fechaAsignada)}</span>
                  </div>
                )}
                <div className="detail-row">
                  <span className="detail-label">Contacto:</span>
                  <span>{appointment.datosCliente.telefono}</span>
                </div>
                {appointment.precioEstimado && (
                  <div className="detail-row">
                    <span className="detail-label">Precio:</span>
                    <span>{formatCurrency(appointment.precioEstimado)}</span>
                  </div>
                )}
                {appointment.motivoConsulta && (
                  <div className="detail-row">
                    <span className="detail-label">Motivo:</span>
                    <span className="motivo-text">{appointment.motivoConsulta}</span>
                  </div>
                )}
                {appointment.notasInternas && (
                  <div className="detail-row">
                    <span className="detail-label">Notas:</span>
                    <span className="notas-text">{appointment.notasInternas}</span>
                  </div>
                )}
              </div>

              <div className="appointment-actions">
                {appointment.estado === 'pendiente' && (
                  <button 
                    onClick={() => openConfirmModal(appointment)}
                    className="btn-confirm"
                  >
                    Confirmar
                  </button>
                )}
                {appointment.estado === 'confirmado' && (
                  <button 
                    onClick={() => {
                      const notas = prompt('Notas del turno completado:');
                      if (notas !== null) completeAppointment(appointment._id, notas);
                    }}
                    className="btn-complete"
                  >
                    Completar
                  </button>
                )}
                {['pendiente', 'confirmado'].includes(appointment.estado) && (
                  <button 
                    onClick={() => {
                      const motivo = prompt('Motivo de cancelación:');
                      if (motivo) cancelAppointment(appointment._id, motivo);
                    }}
                    className="btn-cancel"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderProducts = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando productos...</p>
        </div>
      );
    }

    return (
      <div className="products-content">
        <div className="section-header">
          <h2>Gestión de Productos</h2>
          <button 
            className="btn btn-primary"
            onClick={() => {
              resetProductForm();
              setShowProductModal(true);
            }}
          >
            ➕ Nuevo Producto
          </button>
        </div>

        <div className="products-grid">
          {products.length === 0 ? (
            <div className="empty-state">
              <h3>No hay productos</h3>
              <p>Comienza agregando tu primer producto</p>
            </div>
          ) : (
            products.map(product => (
              <div key={product._id} className="product-card">
                <div className="product-header">
                  <h4>{product.nombre}</h4>
                  <span className={`category-badge category-${product.categoria.toLowerCase()}`}>
                    {product.categoria}
                  </span>
                </div>
                
                <div className="product-details">
                  <p className="product-description">{product.descripcion}</p>
                  <div className="product-info">
                    <div className="detail-row">
                      <span className="detail-label">Precio:</span>
                      <span>{formatCurrency(product.precio)} / {product.unidadMedida}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Stock:</span>
                      <span>{product.stock} {product.unidadMedida}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Estado:</span>
                      <span className={`status-badge ${product.activo ? 'status-active' : 'status-inactive'}`}>
                        {product.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="product-actions">
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => editProduct(product)}
                  >
                    ✏️ Editar
                  </button>
                  {product.activo && (
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => deactivateProduct(product._id)}
                    >
                      🗑️ Desactivar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderUsers = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando usuarios...</p>
        </div>
      );
    }

    return (
      <div className="users-content">
        <div className="section-header">
          <h2>Gestión de Usuarios</h2>
          <div className="user-stats">
            <span>Total: {users.length} usuarios</span>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              resetUserForm();
              setShowEditUserModal(true);
            }}
          >
            ➕ Nuevo Usuario
          </button>
        </div>

        <div className="users-table">
          {users.length === 0 ? (
            <div className="empty-state">
              <h3>No hay usuarios</h3>
              <p>No se encontraron usuarios registrados</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Tipo Permiso</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td data-label="Nombre">
                      <div className="user-info">
                        <strong>{user.nombreCompleto}</strong>
                      </div>
                    </td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Tipo Permiso">
                      <span className={`role-badge role-${user.tipoPermiso}`}>
                        {user.tipoPermiso}
                      </span>
                    </td>
                    <td data-label="Estado">
                      <span className={`status-badge ${user.activo ? 'status-active' : 'status-inactive'}`}>
                        {user.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td data-label="Fecha Registro">{formatDate(user.createdAt)}</td>
                    <td data-label="Acciones">
                      <div className="user-actions">
                        {user.tipoPermiso !== 'Administrador' && (
                          <>
                            <button 
                              className={`btn btn-sm ${user.activo ? 'btn-danger' : 'btn-success'}`}
                              onClick={() => toggleUserStatus(user._id, !user.activo)}
                            >
                              {user.activo ? '🚫 Desactivar' : '✅ Activar'}
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteUser(user._id)}
                            >
                              🗑️ Eliminar
                            </button>
                          </>
                        )}
                        <button 
                          className="btn btn-primary btn-sm"
                          onClick={() => editUser(user)}
                        >
                          ✏️ Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  };

  const renderMedicalHistory = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando historias clínicas...</p>
        </div>
      );
    }

    return (
      <div className="medical-history-content">
        <div className="section-header">
          <h2>📋 Historia Clínica</h2>
          <button onClick={createMedicalHistory} className="btn btn-primary">
            + Nueva Historia Clínica
          </button>
        </div>

        <div className="filters-section">
          <input
            type="text"
            placeholder="🔍 Buscar por mascota, propietario o tipo de consulta..."
            value={searchHistory}
            onChange={(e) => setSearchHistory(e.target.value)}
            className="search-input"
          />
          <span className="filter-info">
            Mostrando {filteredMedicalHistory.length} de {medicalHistory.length} registros
          </span>
        </div>

        {filteredMedicalHistory.length === 0 ? (
          <div className="empty-state">
            <h3>No hay historias clínicas</h3>
            <p>{searchHistory ? 'No se encontraron resultados para tu búsqueda' : 'Crea la primera historia clínica'}</p>
            <button onClick={createMedicalHistory} className="btn btn-primary">
              + Nueva Historia Clínica
            </button>
          </div>
        ) : (
          <div className="history-table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Mascota</th>
                  <th>Propietario</th>
                  <th>Tipo Consulta</th>
                  <th>Diagnóstico</th>
                  <th>Veterinario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicalHistory.map((history) => (
                  <tr key={history._id}>
                    <td data-label="Fecha">
                      {new Date(history.fechaConsulta).toLocaleDateString('es-AR')}
                    </td>
                    <td data-label="Mascota">
                      <strong>{history.mascotaNombre}</strong>
                      <br />
                      <small>{history.mascotaEspecie} - {history.mascotaRaza || 'Sin raza'}</small>
                    </td>
                    <td data-label="Propietario">
                      <strong>{history.propietarioNombre}</strong>
                      <br />
                      <small>{history.propietarioTelefono}</small>
                    </td>
                    <td data-label="Tipo Consulta">
                      <span className="badge badge-info">{history.tipoConsulta}</span>
                    </td>
                    <td data-label="Diagnóstico">
                      <div className="diagnosis-cell">
                        {history.diagnostico?.substring(0, 60)}
                        {history.diagnostico?.length > 60 && '...'}
                      </div>
                    </td>
                    <td data-label="Veterinario">{history.veterinarioNombre || 'No especificado'}</td>
                    <td data-label="Acciones">
                      <div className="action-buttons">
                        <button
                          onClick={() => editMedicalHistory(history)}
                          className="btn btn-primary btn-sm"
                          title="Ver/Editar"
                        >
                          👁️ Ver
                        </button>
                        <button
                          onClick={() => deleteMedicalHistory(history._id)}
                          className="btn btn-danger btn-sm"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderAgenda = () => {
    const appointments = agendaData.appointments || [];
    const view = agendaData.view || agendaView;
    const range = agendaData.range || {};

    // Agrupar turnos por día (YYYY-MM-DD)
    const appointmentsByDay = appointments.reduce((acc, item) => {
      if (!item.fecha) return acc;
      const d = new Date(item.fecha);
      const key = d.toISOString().split('T')[0];
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    const buildCalendarDays = () => {
      if (!range.start || !range.end) return [];
      const start = new Date(range.start);
      const end = new Date(range.end);
      const days = [];
      const current = new Date(start);
      while (current < end) {
        days.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
      return days;
    };

    const calendarDays = (view === 'week' || view === 'month') ? buildCalendarDays() : [];

    return (
      <div className="agenda-content">
        <div className="section-header">
          <h2>Agenda</h2>
          <div className="filters">
            <select
              className="filter-select"
              value={agendaView}
              onChange={(e) => setAgendaView(e.target.value)}
            >
              <option value="day">Día</option>
              <option value="week">Semana</option>
              <option value="month">Mes</option>
            </select>
            <input
              type="date"
              className="filter-date"
              value={agendaDate}
              onChange={(e) => setAgendaDate(e.target.value)}
            />
            <button onClick={fetchAgenda} className="btn-refresh">Actualizar</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">Cargando agenda...</div>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <h3>No hay turnos en la agenda</h3>
            <p>Cambia la fecha o la vista para ver otros días.</p>
          </div>
        ) : view === 'day' ? (
          <div className="appointments-grid">
            {appointments.map((item) => (
              <div key={item.id} className="appointment-card">
                <div className="appointment-header">
                  <div className="appointment-client">
                    <strong>{item.cliente}</strong>
                    <span className="appointment-pet">{item.mascota} - {item.especie}</span>
                  </div>
                  {getStatusBadge(item.estado)}
                </div>
                <div className="appointment-details">
                  <div className="detail-row">
                    <span className="detail-label">Fecha/Hora:</span>
                    <span>{item.fecha ? new Date(item.fecha).toLocaleString('es-AR') : '-'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Tipo:</span>
                    <span>{item.tipoConsulta}</span>
                  </div>
                  {item.motivo && (
                    <div className="detail-row">
                      <span className="detail-label">Motivo:</span>
                      <span className="motivo-text">{item.motivo}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="agenda-calendar">
            <div className="calendar-grid">
              {calendarDays.map((day) => {
                const key = day.toISOString().split('T')[0];
                const dayAppointments = appointmentsByDay[key] || [];
                return (
                  <div key={key} className="calendar-day">
                    <div className="calendar-day-header">
                      <span className="calendar-day-name">
                        {day.toLocaleDateString('es-AR', { weekday: 'short' })}
                      </span>
                      <span className="calendar-day-number">{day.getDate()}</span>
                    </div>
                    <div className="calendar-day-body">
                      {dayAppointments.length === 0 ? (
                        <span className="calendar-empty">Sin turnos</span>
                      ) : (
                        dayAppointments.map((item) => (
                          <div key={item.id} className="calendar-appointment-pill">
                            <span className="pill-time">
                              {item.fecha ? new Date(item.fecha).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                            </span>
                            <span className="pill-title">{item.mascota} ({item.tipoConsulta})</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderIngredients = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando ingredientes...</p>
        </div>
      );
    }

    return (
      <div className="orders-content">
        <div className="section-header">
          <h2>Ingredientes Necesarios</h2>
        </div>
        {ingredientsItems.length === 0 ? (
          <div className="empty-state">
            <h3>No hay pedidos confirmados</h3>
            <p>No se encontraron pedidos confirmados para mostrar ingredientes.</p>
          </div>
        ) : (
          <div className="orders-grid">
            {ingredientsItems.map(item => (
              <div key={item.id} className="order-card">
                <div className="order-header">
                  <h4>{item.mascota} ({item.especie})</h4>
                  <span><strong>Cliente:</strong> {item.cliente}</span>
                </div>
                <div className="order-details">
                  <div className="order-row">
                    <span><strong>Viandas:</strong> {item.cantidadViandas}</span>
                    {item.fechaConfirmacion && (
                      <span><strong>Confirmado:</strong> {formatDate(item.fechaConfirmacion)}</span>
                    )}
                  </div>
                  <div className="order-row">
                    <span><strong>Ingredientes / Especificaciones:</strong></span>
                  </div>
                  <div className="motivo-text">
                    {item.ingredientes || 'Sin especificar'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderDeliveredReports = () => {
    if (loading) {
      return (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando reportes de pedidos entregados...</p>
        </div>
      );
    }
    return (
      <div className="orders-content">
        <div className="section-header">
          <h2>Reportes de Pedidos Entregados</h2>
          <div className="filters">
            <input
              type="date"
              className="filter-date"
              value={reportFilters.dateFrom}
              onChange={(e) => setReportFilters({ ...reportFilters, dateFrom: e.target.value })}
            />
            <input
              type="date"
              className="filter-date"
              value={reportFilters.dateTo}
              onChange={(e) => setReportFilters({ ...reportFilters, dateTo: e.target.value })}
            />
            <button onClick={fetchDeliveredReports} className="btn-refresh">
              Filtrar
            </button>
          </div>
        </div>

        {deliveredReportItems.length === 0 ? (
          <div className="empty-state">
            <h3>No hay pedidos entregados en el rango seleccionado</h3>
          </div>
        ) : (
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Fecha Entrega</th>
                  <th>Cliente</th>
                  <th>Mascota</th>
                  <th>Viandas</th>
                  <th>Ingredientes</th>
                  <th>Método</th>
                  <th>Tiempo Confirmación → Entrega</th>
                </tr>
              </thead>
              <tbody>
                {deliveredReportItems.map(item => (
                  <tr key={item.id}>
                    <td>{item.fechaEntrega ? formatDateTime(item.fechaEntrega) : '-'}</td>
                    <td>{item.cliente}</td>
                    <td>{item.mascota}</td>
                    <td>{item.detalle?.cantidadViandas}</td>
                    <td>{item.detalle?.ingredientes}</td>
                    <td>{item.detalle?.deliveryMethod === 'domicilio' ? 'Domicilio' : 'Sucursal'}</td>
                    <td>{item.tiempoEntreConfirmacionYEntregaDias?.toFixed(2)} días</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* --- Nuevo reporte: pedidos pendientes / confirmados --- */}
        <div className="section-divider" />

        <div className="section-header">
          <h2>Reporte de Pedidos Pendientes / Confirmados</h2>
          <div className="filters">
            <input
              type="date"
              className="filter-date"
              value={statusReportFilters.dateFrom}
              onChange={(e) =>
                setStatusReportFilters({ ...statusReportFilters, dateFrom: e.target.value })
              }
            />
            <input
              type="date"
              className="filter-date"
              value={statusReportFilters.dateTo}
              onChange={(e) =>
                setStatusReportFilters({ ...statusReportFilters, dateTo: e.target.value })
              }
            />
            <select
              className="filter-select"
              value={statusReportFilters.estado}
              onChange={(e) =>
                setStatusReportFilters({ ...statusReportFilters, estado: e.target.value })
              }
            >
              <option value="all">Pendientes y Confirmados</option>
              <option value="pendiente">Solo Pendientes</option>
              <option value="confirmado">Solo Confirmados</option>
            </select>
            <button onClick={fetchStatusReports} className="btn-refresh">
              Filtrar
            </button>
          </div>
        </div>

        {statusReportItems.length === 0 ? (
          <div className="empty-state">
            <h3>No hay pedidos en el rango / estado seleccionado</h3>
          </div>
        ) : (
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Cliente</th>
                  <th>Email</th>
                  <th>Mascota</th>
                  <th>Especie</th>
                  <th>Viandas</th>
                  <th>Método</th>
                  <th>Sucursal</th>
                </tr>
              </thead>
              <tbody>
                {statusReportItems.map(item => (
                  <tr key={item.id}>
                    <td>{item.fecha ? formatDate(item.fecha) : '-'}</td>
                    <td>{item.estado}</td>
                    <td>{item.cliente || '-'}</td>
                    <td>{item.email || '-'}</td>
                    <td>{item.mascota || '-'}</td>
                    <td>{item.especie || '-'}</td>
                    <td>{item.cantidadViandas || '-'}</td>
                    <td>{item.deliveryMethod || '-'}</td>
                    <td>{item.sucursal || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>  
    ); 
  };

  const viewPetOrders = async (petName, email) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/pet-orders?petName=${encodeURIComponent(petName)}&email=${encodeURIComponent(email)}`, getAuthHeaders());
      
      // Create a modal or navigate to show pet orders
      alert(`Historial de ${petName}:\n\n${response.data.map(order => 
        `Fecha: ${formatDate(order.createdAt)}\nEstado: ${order.estado}\nViandas: ${order.cantidadViandas} kg`
      ).join('\n\n')}`);
    } catch (error) {
      console.error('Error fetching pet orders:', error);
      alert('Error cargando historial de la mascota');
    }
  };

  const toggleUserStatus = async (userId, newStatus) => {
    try {
      await axios.put(`${API_BASE_URL}/admin/users/${userId}/status`, 
        { activo: newStatus }, 
        getAuthHeaders()
      );
      fetchUsers();
      alert(`Usuario ${newStatus ? 'activado' : 'desactivado'} exitosamente`);
    } catch (error) {
      console.error('Error updating user status:', error);
      alert('Error actualizando estado del usuario');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este usuario? Esta acción no se puede deshacer.')) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/admin/users/${userId}`, getAuthHeaders());
      fetchUsers();
      alert('Usuario eliminado exitosamente');
    } catch (error) {
      console.error('Error eliminando usuario:', error);
      alert('Error eliminando usuario');
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'orders':
        return renderOrders();
      case 'turnos':
        return renderTurnos();
      case 'agenda':
        return renderAgenda();
      case 'ingredients':
        return renderIngredients();
      case 'reports':
        return renderDeliveredReports();
      case 'products':
        return renderProducts();
      case 'users':
        return renderUsers();
      case 'historia':
        return renderMedicalHistory();
      default:
        return renderDashboard();
    }
  };  
    return (
    <div className="admin-panel">
      <header className="admin-header">
        <h1 className="admin-title">Panel de Administración</h1>
        <button
          className="admin-hamburger-btn"
          onClick={() => setIsMobileMenuOpen(prev => !prev)}
        >
          <span className="line" />
          <span className="line" />
          <span className="line" />
        </button>
      </header>

      <div className="admin-layout">
        {/* Menú / sidebar */}
        <nav
          className={
            isMobileMenuOpen
              ? "admin-nav admin-nav--open"
              : "admin-nav"
          }
        >
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('dashboard');
              setIsMobileMenuOpen(false);
            }}
          >
            Dashboard
          </button>
          <button
            className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('orders');
              setIsMobileMenuOpen(false);
            }}
          >
            Pedidos
          </button>
          <button
            className={`nav-tab ${activeTab === 'turnos' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('turnos');
              setIsMobileMenuOpen(false);
            }}
          >
            Turnos
          </button>
          <button
            className={`nav-tab ${activeTab === 'agenda' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('agenda');
              setIsMobileMenuOpen(false);
            }}
          >
            Agenda
          </button>
          <button
            className={`nav-tab ${activeTab === 'ingredients' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('ingredients');
              setIsMobileMenuOpen(false);
            }}
          >
            Ingredientes
          </button>
          <button
            className={`nav-tab ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('reports');
              setIsMobileMenuOpen(false);
            }}
          >
            Reportes
          </button>
          <button
            className={`nav-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('products');
              setIsMobileMenuOpen(false);
            }}
          >
            Productos
          </button>
          <button
            className={`nav-tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('users');
              setIsMobileMenuOpen(false);
            }}
          >
            Usuarios
          </button>
          <button
            className={`nav-tab ${activeTab === 'historia' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('historia');
              setIsMobileMenuOpen(false);
            }}
          >
            Historia Clínica
          </button>
        </nav>

        {/* Contenido de la pestaña */}
        <div className="admin-content">
          {renderTabContent()}
        </div>
      </div>

      {/* aquí siguen tus modales existentes */}

    {/* aquí van los modales existentes: producto, turno, pedido, etc. */}

    {/* Modal de productos */}
    {showProductModal && (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h3>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h3>
            <button onClick={() => setShowProductModal(false)} className="modal-close">×</button>
          </div>
          <form onSubmit={handleProductSubmit} className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label>Nombre del Producto</label>
                <input
                  type="text"
                  value={productForm.nombre}
                  onChange={(e) => setProductForm({...productForm, nombre: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Categoría</label>
                <select
                  value={productForm.categoria}
                  onChange={(e) => setProductForm({...productForm, categoria: e.target.value})}
                >
                  <option value="Viandas">Viandas</option>
                  <option value="Suplementos">Suplementos</option>
                  <option value="Accesorios">Accesorios</option>
                  <option value="Medicamentos">Medicamentos</option>
                  <option value="Otros">Otros</option>
                </select>
              </div>

              <div className="form-group">
                <label>Precio</label>
                <input
                  type="number"
                  step="0.01"
                  value={productForm.precio}
                  onChange={(e) => setProductForm({...productForm, precio: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stock</label>
                <input
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Unidad de Medida</label>
                <select
                  value={productForm.unidadMedida}
                  onChange={(e) => setProductForm({...productForm, unidadMedida: e.target.value})}
                >
                  <option value="kg">Kilogramos</option>
                  <option value="g">Gramos</option>
                  <option value="ml">Mililitros</option>
                  <option value="unidad">Unidad</option>
                </select>
              </div>
            </div>
            <div className="form-group full-width">
              <label>Descripción</label>
              <textarea
                value={productForm.descripcion}
                onChange={(e) => setProductForm({...productForm, descripcion: e.target.value})}
                rows="3"
              />
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowProductModal(false)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" className="btn-primary">
                {editingProduct ? 'Actualizar' : 'Crear'} Producto
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

      {/* Modal de confirmación de turno */}
      {showAppointmentModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Confirmar Turno</h3>
              <button onClick={() => setShowAppointmentModal(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); confirmAppointment(editingAppointment._id); }}>
              <div className="form-group">
                <label>Fecha y Hora Asignada:</label>
                <input
                  type="datetime-local"
                  value={appointmentForm.fechaAsignada}
                  onChange={(e) => setAppointmentForm({...appointmentForm, fechaAsignada: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Precio Estimado:</label>
                <input
                  type="number"
                  value={appointmentForm.precioEstimado}
                  onChange={(e) => setAppointmentForm({...appointmentForm, precioEstimado: e.target.value})}
                  placeholder="Precio en pesos"
                />
              </div>
              <div className="form-group">
                <label>Notas Internas:</label>
                <textarea
                  value={appointmentForm.notasInternas}
                  onChange={(e) => setAppointmentForm({...appointmentForm, notasInternas: e.target.value})}
                  rows="3"
                  placeholder="Notas para el equipo..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAppointmentModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Confirmar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal de edición de pedido */}
      {showEditOrderModal && editingOrder && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Editar Pedido</h3>
              <button onClick={() => setShowEditOrderModal(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleOrderUpdate} className="modal-body">
              <div className="form-section">
                <h4>Datos del Cliente</h4>
                <div className="form-group">
                  <label>Nombre Completo</label>
                  <input
                    type="text"
                    value={editingOrder.datosCliente?.nombreCompleto || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosCliente: { ...editingOrder.datosCliente, nombreCompleto: e.target.value }
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editingOrder.datosCliente?.email || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosCliente: { ...editingOrder.datosCliente, email: e.target.value }
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    value={editingOrder.datosCliente?.telefono || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosCliente: { ...editingOrder.datosCliente, telefono: e.target.value }
                    })}
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>Datos de la Mascota</h4>
                <div className="form-group">
                  <label>Nombre de la Mascota</label>
                  <input
                    type="text"
                    value={editingOrder.datosMascota?.nombre || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosMascota: { ...editingOrder.datosMascota, nombre: e.target.value }
                    })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Especie</label>
                  <select
                    value={editingOrder.datosMascota?.especie || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosMascota: { ...editingOrder.datosMascota, especie: e.target.value }
                    })}
                    required
                  >
                    <option value="Canino">Canino</option>
                    <option value="Felino">Felino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Peso (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingOrder.datosMascota?.peso || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      datosMascota: { ...editingOrder.datosMascota, peso: parseFloat(e.target.value) }
                    })}
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <h4>Detalles del Pedido</h4>
                <div className="form-group">
                  <label>Cantidad de Viandas</label>
                  <input
                    type="number"
                    value={editingOrder.cantidadViandas || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      cantidadViandas: parseInt(e.target.value)
                    })}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label>Peso Total (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingOrder.pesoTotal || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      pesoTotal: parseFloat(e.target.value)
                    })}
                    placeholder="Peso total del pedido"
                  />
                </div>
                <div className="form-group">
                  <label>Precio Total ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingOrder.costoTotal || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      costoTotal: parseFloat(e.target.value)
                    })}
                    placeholder="Precio total del pedido"
                  />
                </div>
                <div className="form-group">
                  <label>Ingredientes / Especificaciones</label>
                  <textarea
                    value={editingOrder.ingredientes || editingOrder.comentario || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      ingredientes: e.target.value
                    })}
                    rows="4"
                    placeholder="Lista de ingredientes, especificaciones especiales, proteínas incluidas, etc."
                  />
                </div>
                <div className="form-group">
                  <label>Condición Corporal (Opcional)</label>
                  <select
                    value={editingOrder.condicionCorporal || ''}
                    onChange={(e) => setEditingOrder({
                      ...editingOrder,
                      condicionCorporal: e.target.value
                    })}
                  >
                    <option value="">Sin especificar</option>
                    <option value="Muy Delgado">Muy Delgado</option>
                    <option value="Delgado">Delgado</option>
                    <option value="Óptimo">Óptimo</option>
                    <option value="Sobrepeso">Sobrepeso</option>
                    <option value="Obeso">Obeso</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowEditOrderModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Actualizar Pedido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal de edición de usuario */}
      {showEditUserModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
              <button onClick={() => setShowEditUserModal(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleUserSubmit} className="modal-body">
              {userFormError && (
                <div className="form-error">
                  {userFormError}
                </div>
              )}
              <div className="form-group">
                <label>Nombre Completo</label>
                <input
                  type="text"
                  value={userForm.nombre}
                  onChange={(e) => setUserForm({...userForm, nombre: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                  required
                />
              </div>
              {!editingUser && (
                <div className="form-group">
                  <label>Contraseña inicial</label>
                  <input
                    type="password"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Contraseña inicial para el usuario"
                  />
                </div>
              )}
              <div className="form-group">
                <label>Tipo de Permiso</label>
                <select
                  value={userForm.tipoPermiso}
                  onChange={(e) => setUserForm({...userForm, tipoPermiso: e.target.value})}
                >
                  <option value="Cliente">Cliente</option>
                  <option value="Veterinario">Veterinario</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEditUserModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Actualizar Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
     {/* Modal de Historia Clínica */}
     {showHistoryModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-large">
            <div className="modal-header">
              <h3>{editingHistory ? '📝 Editar Historia Clínica' : '➕ Nueva Historia Clínica'}</h3>
              <button onClick={() => setShowHistoryModal(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleHistorySubmit} className="modal-body">
              {/* Datos de la Mascota */}
              <div className="form-section">
                <h4>🐾 Datos de la Mascota</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nombre de la Mascota *</label>
                    <input
                      type="text"
                      value={historyForm.mascotaNombre}
                      onChange={(e) => setHistoryForm({...historyForm, mascotaNombre: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Especie *</label>
                    <select
                      value={historyForm.mascotaEspecie}
                      onChange={(e) => setHistoryForm({...historyForm, mascotaEspecie: e.target.value})}
                      required
                    >
                      <option value="Canino">Canino</option>
                      <option value="Felino">Felino</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Raza</label>
                    <input
                      type="text"
                      value={historyForm.mascotaRaza}
                      onChange={(e) => setHistoryForm({...historyForm, mascotaRaza: e.target.value})}
                      placeholder="Ej: Labrador, Persa, etc."
                    />
                  </div>
                  <div className="form-group">
                    <label>Edad</label>
                    <input
                      type="text"
                      value={historyForm.mascotaEdad}
                      onChange={(e) => setHistoryForm({...historyForm, mascotaEdad: e.target.value})}
                      placeholder="Ej: 3 años, 6 meses"
                    />
                  </div>
                  <div className="form-group">
                    <label>Peso (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={historyForm.mascotaPeso}
                      onChange={(e) => setHistoryForm({...historyForm, mascotaPeso: e.target.value})}
                      placeholder="0.0"
                    />
                  </div>
                </div>
              </div>
              {/* Datos del Propietario */}
              <div className="form-section">
                <h4>👤 Datos del Propietario</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Nombre Completo *</label>
                    <input
                      type="text"
                      value={historyForm.propietarioNombre}
                      onChange={(e) => setHistoryForm({...historyForm, propietarioNombre: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={historyForm.propietarioEmail}
                      onChange={(e) => setHistoryForm({...historyForm, propietarioEmail: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Teléfono</label>
                    <input
                      type="tel"
                      value={historyForm.propietarioTelefono}
                      onChange={(e) => setHistoryForm({...historyForm, propietarioTelefono: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Información de la Consulta */}
              <div className="form-section">
                <h4>🏥 Información de la Consulta</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Fecha de Consulta *</label>
                    <input
                      type="date"
                      value={historyForm.fechaConsulta}
                      onChange={(e) => setHistoryForm({...historyForm, fechaConsulta: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Tipo de Consulta *</label>
                    <select
                      value={historyForm.tipoConsulta}
                      onChange={(e) => setHistoryForm({...historyForm, tipoConsulta: e.target.value})}
                      required
                    >
                      <option value="Consulta General">Consulta General</option>
                      <option value="Vacunación">Vacunación</option>
                      <option value="Control de Salud">Control de Salud</option>
                      <option value="Emergencia">Emergencia</option>
                      <option value="Seguimiento">Seguimiento</option>
                      <option value="Consulta Nutricional BARF">Consulta Nutricional BARF</option>
                      <option value="Cirugía">Cirugía</option>
                      <option value="Análisis Clínicos">Análisis Clínicos</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Motivo de la Consulta</label>
                  <textarea
                    value={historyForm.motivoConsulta}
                    onChange={(e) => setHistoryForm({...historyForm, motivoConsulta: e.target.value})}
                    rows="2"
                    placeholder="Describe brevemente el motivo de la consulta..."
                  />
                </div>
              </div>

              {/* Examen Clínico */}
              <div className="form-section">
                <h4>🩺 Examen Clínico</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>Temperatura (°C)</label>
                    <input
                      type="text"
                      value={historyForm.temperatura}
                      onChange={(e) => setHistoryForm({...historyForm, temperatura: e.target.value})}
                      placeholder="Ej: 38.5"
                    />
                  </div>
                  <div className="form-group">
                    <label>Frecuencia Cardíaca (lpm)</label>
                    <input
                      type="text"
                      value={historyForm.frecuenciaCardiaca}
                      onChange={(e) => setHistoryForm({...historyForm, frecuenciaCardiaca: e.target.value})}
                      placeholder="Ej: 80-120"
                    />
                  </div>
                  <div className="form-group">
                    <label>Frecuencia Respiratoria (rpm)</label>
                    <input
                      type="text"
                      value={historyForm.frecuenciaRespiratoria}
                      onChange={(e) => setHistoryForm({...historyForm, frecuenciaRespiratoria: e.target.value})}
                      placeholder="Ej: 20-30"
                    />
                  </div>
                  <div className="form-group">
                    <label>Condición Corporal</label>
                    <select
                      value={historyForm.condicionCorporal}
                      onChange={(e) => setHistoryForm({...historyForm, condicionCorporal: e.target.value})}
                    >
                      <option value="">Sin especificar</option>
                      <option value="Muy Delgado">Muy Delgado</option>
                      <option value="Delgado">Delgado</option>
                      <option value="Óptimo">Óptimo</option>
                      <option value="Sobrepeso">Sobrepeso</option>
                      <option value="Obeso">Obeso</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Diagnóstico y Tratamiento */}
              <div className="form-section">
                <h4>💊 Diagnóstico y Tratamiento</h4>
                <div className="form-group">
                  <label>Diagnóstico *</label>
                  <textarea
                    value={historyForm.diagnostico}
                    onChange={(e) => setHistoryForm({...historyForm, diagnostico: e.target.value})}
                    rows="3"
                    required
                    placeholder="Describe el diagnóstico..."
                  />
                </div>
                <div className="form-group">
                  <label>Tratamiento</label>
                  <textarea
                    value={historyForm.tratamiento}
                    onChange={(e) => setHistoryForm({...historyForm, tratamiento: e.target.value})}
                    rows="3"
                    placeholder="Describe el tratamiento indicado..."
                  />
                </div>
              </div>

              {/* Observaciones y Seguimiento */}
              <div className="form-section">
                <h4>📝 Observaciones y Seguimiento</h4>
                <div className="form-group">
                  <label>Observaciones Generales</label>
                  <textarea
                    value={historyForm.observaciones}
                    onChange={(e) => setHistoryForm({...historyForm, observaciones: e.target.value})}
                    rows="3"
                    placeholder="Observaciones adicionales..."
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Próxima Cita</label>
                    <input
                      type="date"
                      value={historyForm.proximaCita}
                      onChange={(e) => setHistoryForm({...historyForm, proximaCita: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Veterinario</label>
                    <input
                      type="text"
                      value={historyForm.veterinarioNombre}
                      onChange={(e) => setHistoryForm({...historyForm, veterinarioNombre: e.target.value})}
                      placeholder="Nombre del veterinario"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowHistoryModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {editingHistory ? 'Actualizar' : 'Crear'} Historia Clínica
                </button>
              </div>
            </form>
          </div>
        </div>
      )}      
    </div>
  );
};
  
export default AdminPanel;

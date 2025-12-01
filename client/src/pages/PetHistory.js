import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './PetHistory.css';

const PetHistory = () => {
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [petOrders, setPetOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPetHistory();
  }, []);

  const fetchPetHistory = async () => {
    try {
      const response = await axios.get('/api/admin/pet-history');
      setPets(response.data);
    } catch (error) {
      toast.error('Error al cargar el historial de mascotas');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPetOrders = async (petName, ownerEmail) => {
    try {
      const response = await axios.get(`/api/admin/pet-orders?petName=${encodeURIComponent(petName)}&email=${encodeURIComponent(ownerEmail)}`);
      setPetOrders(response.data);
      setSelectedPet({ name: petName, email: ownerEmail });
    } catch (error) {
      toast.error('Error al cargar los pedidos de la mascota');
      console.error('Error:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pendiente': { class: 'status-pending', text: 'Pendiente' },
      'confirmado': { class: 'status-confirmed', text: 'Confirmado' },
      'entregado': { class: 'status-delivered', text: 'Entregado' }
    };
    
    const config = statusConfig[status] || statusConfig['pendiente'];
    return <span className={`status-badge ${config.class}`}>{config.text}</span>;
  };

  if (loading) {
    return (
      <div className="pet-history">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando historial de mascotas...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pet-history">
      <div className="container">
        <div className="pet-history-header">
          <h1>🐕 Historial de Mascotas</h1>
          <p>Gestiona el historial de pedidos por mascota</p>
        </div>

        <div className="pet-history-content">
          {/* Pet List */}
          <div className="pets-list">
            <div className="card">
              <h3>Mascotas Registradas</h3>
              {pets.length === 0 ? (
                <div className="empty-state">
                  <p>No hay mascotas registradas aún.</p>
                </div>
              ) : (
                <div className="pets-grid">
                  {pets.map((pet, index) => (
                    <div 
                      key={index} 
                      className={`pet-card ${selectedPet?.name === pet.nombreMascota && selectedPet?.email === pet.email ? 'selected' : ''}`}
                      onClick={() => fetchPetOrders(pet.nombreMascota, pet.email)}
                    >
                      <div className="pet-info">
                        <h4>🐕 {pet.nombreMascota}</h4>
                        <p><strong>Propietario:</strong> {pet.nombreCompleto}</p>
                        <p><strong>Email:</strong> {pet.email}</p>
                        <p><strong>Especie:</strong> {pet.especie}</p>
                        <p><strong>Raza:</strong> {pet.raza}</p>
                        <p><strong>Peso:</strong> {pet.peso} kg</p>
                      </div>
                      <div className="pet-stats">
                        <span className="stat">
                          <strong>{pet.totalPedidos}</strong> pedidos
                        </span>
                        <span className="stat">
                          <strong>{pet.totalViandas}</strong> viandas
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pet Orders History */}
          {selectedPet && (
            <div className="pet-orders">
              <div className="card">
                <div className="pet-orders-header">
                  <h3>📋 Historial de Pedidos - {selectedPet.name}</h3>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedPet(null);
                      setPetOrders([]);
                    }}
                  >
                    ← Volver
                  </button>
                </div>

                {petOrders.length === 0 ? (
                  <div className="empty-state">
                    <p>No hay pedidos para esta mascota.</p>
                  </div>
                ) : (
                  <div className="orders-timeline">
                    {petOrders.map((order) => (
                      <div key={order._id} className="timeline-item">
                        <div className="timeline-marker"></div>
                        <div className="timeline-content">
                          <div className="order-summary">
                            <div className="order-header">
                              <h4>Pedido #{order._id.slice(-6)}</h4>
                              <div className="order-meta">
                                {getStatusBadge(order.status)}
                                <span className="order-date">{formatDate(order.createdAt)}</span>
                              </div>
                            </div>
                            
                            <div className="order-details">
                              <div className="detail-row">
                                <span><strong>Cantidad:</strong> {order.cantidadViandas} viandas</span>
                                <span><strong>Entrega:</strong> {order.deliveryMethod === 'domicilio' ? '🚚 Domicilio' : '🏪 Sucursal'}</span>
                              </div>
                              
                              {order.fechaEstimadaFinalizacion && (
                                <div className="detail-row">
                                  <span><strong>Estimado agotamiento:</strong> {formatDate(order.fechaEstimadaFinalizacion)}</span>
                                </div>
                              )}
                              
                              {order.comentario && (
                                <div className="detail-row">
                                  <span><strong>Comentarios:</strong> {order.comentario}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetHistory;

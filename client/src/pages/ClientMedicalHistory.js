import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';
import './Login.css';

const ClientMedicalHistory = () => {
  const { isClient } = useContext(AuthContext);
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPet, setSelectedPet] = useState('all');

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  useEffect(() => {
    const fetchHistory = async () => {
      if (!isClient || !isClient()) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_BASE_URL}/client/medical-history`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setHistories(response.data || []);
      } catch (error) {
        console.error('Error fetching client medical history:', error);
        toast.error('Error al cargar tus historias clínicas');
        setHistories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [API_BASE_URL, isClient]);

  // Agrupar por mascota
  const petsMap = histories.reduce((acc, h) => {
    const key = `${h.mascotaNombre}||${h.mascotaEspecie || ''}`;
    if (!acc[key]) {
      acc[key] = {
        mascotaNombre: h.mascotaNombre,
        mascotaEspecie: h.mascotaEspecie,
        mascotaRaza: h.mascotaRaza,
        registros: [],
      };
    }
    acc[key].registros.push(h);
    return acc;
  }, {});

  const pets = Object.values(petsMap);

  const filteredPets =
    selectedPet === 'all'
      ? pets
      : pets.filter(
          (p) => `${p.mascotaNombre}||${p.mascotaEspecie || ''}` === selectedPet
        );

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString('es-AR', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : '';

  if (!isClient || !isClient()) {
    return (
      <div className="login-page">
        <div className="container">
          <div className="login-container">
            <div className="login-header">
              <h1>📋 Mis Historias Clínicas</h1>
              <p>Debes iniciar sesión como Cliente para ver tus historias clínicas.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-container">
          <div className="login-header">
            <h1>📋 Mis Historias Clínicas</h1>
            <p>
              Aquí puedes ver el historial clínico registrado de tus mascotas en la
              veterinaria.
            </p>
          </div>

          {loading ? (
            <div className="login-note">
              <small>Cargando historias clínicas...</small>
            </div>
          ) : histories.length === 0 ? (
            <div className="login-note">
              <small>
                Aún no tenemos historias clínicas registradas para tus mascotas.
              </small>
            </div>
          ) : (
            <>
              {/* Selector de mascota si hay más de una */}
              {pets.length > 1 && (
                <div className="form-group">
                  <label className="form-label">Filtrar por mascota</label>
                  <select
                    className="form-control"
                    value={selectedPet}
                    onChange={(e) => setSelectedPet(e.target.value)}
                  >
                    <option value="all">Todas mis mascotas</option>
                    {pets.map((p) => {
                      const key = `${p.mascotaNombre}||${p.mascotaEspecie || ''}`;
                      return (
                        <option key={key} value={key}>
                          {p.mascotaNombre} {p.mascotaEspecie && `(${p.mascotaEspecie})`}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {filteredPets.map((pet) => (
                <div key={`${pet.mascotaNombre}||${pet.mascotaEspecie || ''}`} className="card" style={{ marginBottom: '1rem' }}>
                  <h2>
                    {pet.mascotaNombre}{' '}
                    {pet.mascotaEspecie && <span>({pet.mascotaEspecie})</span>}
                  </h2>
                  <p>
                    {pet.mascotaRaza && <span>Raza: {pet.mascotaRaza} · </span>}
                    Últimas consultas: {pet.registros.length}
                  </p>

                  <div className="order-details">
                    {pet.registros.map((h) => (
                      <div key={h._id} className="order-row" style={{ borderBottom: '1px solid #eee', padding: '0.4rem 0' }}>
                        <div>
                          <strong>{formatDate(h.fechaConsulta)}</strong> ·{' '}
                          {h.tipoConsulta || 'Consulta'}
                        </div>
                        {h.motivoConsulta && (
                          <div>
                            <strong>Motivo:</strong> {h.motivoConsulta}
                          </div>
                        )}
                        {h.diagnostico && (
                          <div>
                            <strong>Diagnóstico:</strong> {h.diagnostico}
                          </div>
                        )}
                        {h.tratamiento && (
                          <div>
                            <strong>Tratamiento:</strong> {h.tratamiento}
                          </div>
                        )}
                        {h.mascotaPeso && (
                          <div>
                            <strong>Peso registrado:</strong> {h.mascotaPeso} kg
                          </div>
                        )}
                        {h.condicionCorporal && (
                          <div>
                            <strong>Condición corporal:</strong> {h.condicionCorporal}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientMedicalHistory;
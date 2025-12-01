import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import axios from 'axios';
import './VeterinaryServices.css';

const VeterinaryServices = () => {
  const [veterinarias, setVeterinarias] = useState([]);
  const [selectedVet, setSelectedVet] = useState(null);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    fetchVeterinarias();
  }, []);

  const fetchVeterinarias = async () => {
    try {
      const response = await axios.get('/api/veterinarias');
      setVeterinarias(response.data);
    } catch (error) {
      toast.error('Error al cargar las veterinarias');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppointmentSubmit = async (data) => {
    try {
      const appointmentData = {
        ...data,
        veterinariaId: selectedVet._id,
        veterinariaNombre: selectedVet.nombre
      };
      
      await axios.post('/api/appointments', appointmentData);
      toast.success('¡Solicitud de turno enviada exitosamente! Te contactaremos pronto.');
      reset();
      setShowAppointmentForm(false);
      setSelectedVet(null);
    } catch (error) {
      toast.error('Error al enviar la solicitud de turno');
      console.error('Error:', error);
    }
  };

  const openAppointmentForm = (vet) => {
    setSelectedVet(vet);
    setShowAppointmentForm(true);
  };

  const closeAppointmentForm = () => {
    setShowAppointmentForm(false);
    setSelectedVet(null);
    reset();
  };

  if (loading) {
    return (
      <div className="veterinary-services">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Cargando veterinarias...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="veterinary-services">
      <div className="container">
        <div className="vet-header">
          <h1>🏥 Veterinarias Asociadas</h1>
          <p>Red de veterinarias especializadas en alimentación BARF</p>
        </div>

        <div className="veterinarias-grid">
          {veterinarias.map(vet => (
            <div key={vet._id} className="card vet-card">
              <div className="vet-info">
                <h3>{vet.nombre}</h3>
                <div className="vet-details">
                  <p><strong>📍 Dirección:</strong> {vet.direccion}</p>
                  <p><strong>📞 Teléfono:</strong> {vet.telefono}</p>
                  <p><strong>📧 Email:</strong> {vet.email}</p>
                  {vet.horarios && (
                    <p><strong>🕒 Horarios:</strong> {vet.horarios}</p>
                  )}
                  {vet.especialidades && vet.especialidades.length > 0 && (
                    <div className="especialidades">
                      <strong>🎯 Especialidades:</strong>
                      <div className="especialidades-tags">
                        {vet.especialidades.map((esp, index) => (
                          <span key={index} className="especialidad-tag">{esp}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="vet-veterinarians">
                <h4>Veterinarios</h4>
                {vet.veterinarios && vet.veterinarios.length > 0 ? (
                  <ul className="veterinarians-list">
                    {vet.veterinarios.map((veterinario, index) => (
                      <li key={index}>
                        <strong>{veterinario.nombre}</strong>
                        {veterinario.especialidad && (
                          <span className="vet-specialty"> - {veterinario.especialidad}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Información de veterinarios disponible por teléfono</p>
                )}
              </div>

              <div className="vet-actions">
                <button 
                  className="btn btn-primary"
                  onClick={() => openAppointmentForm(vet)}
                >
                  📅 Solicitar Turno
                </button>
                <a 
                  href={`tel:${vet.telefono}`}
                  className="btn btn-secondary"
                >
                  📞 Llamar
                </a>
              </div>
            </div>
          ))}
        </div>

        {veterinarias.length === 0 && (
          <div className="card">
            <div className="empty-state">
              <h3>No hay veterinarias disponibles</h3>
              <p>Estamos trabajando para agregar más veterinarias a nuestra red.</p>
            </div>
          </div>
        )}

        {/* Appointment Form Modal */}
        {showAppointmentForm && selectedVet && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>📅 Solicitar Turno Veterinario</h2>
                <button 
                  className="modal-close"
                  onClick={closeAppointmentForm}
                >
                  ✕
                </button>
              </div>

              <div className="selected-vet-info">
                <h3>{selectedVet.nombre}</h3>
                <p>{selectedVet.direccion}</p>
              </div>

              <form onSubmit={handleSubmit(handleAppointmentSubmit)} className="appointment-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nombre del Propietario *</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Tu nombre completo"
                      {...register('nombrePropietario', { required: 'El nombre es requerido' })}
                    />
                    {errors.nombrePropietario && <span className="error">{errors.nombrePropietario.message}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Teléfono *</label>
                    <input 
                      type="tel" 
                      className="form-control"
                      placeholder="Número de teléfono"
                      {...register('telefono', { required: 'El teléfono es requerido' })}
                    />
                    {errors.telefono && <span className="error">{errors.telefono.message}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input 
                    type="email" 
                    className="form-control"
                    placeholder="tu@email.com"
                    {...register('email', { 
                      required: 'El email es requerido',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Email inválido'
                      }
                    })}
                  />
                  {errors.email && <span className="error">{errors.email.message}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nombre de la Mascota *</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Nombre de tu mascota"
                      {...register('nombreMascota', { required: 'El nombre de la mascota es requerido' })}
                    />
                    {errors.nombreMascota && <span className="error">{errors.nombreMascota.message}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Especie *</label>
                    <select 
                      className="form-select"
                      {...register('especie', { required: 'La especie es requerida' })}
                    >
                      <option value="">Selecciona la especie</option>
                      <option value="Perro">Perro</option>
                      <option value="Gato">Gato</option>
                      <option value="Otro">Otro</option>
                    </select>
                    {errors.especie && <span className="error">{errors.especie.message}</span>}
                  </div>
                </div>

                {selectedVet.veterinarios && selectedVet.veterinarios.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Veterinario Preferido</label>
                    <select 
                      className="form-select"
                      {...register('veterinarioPreferido')}
                    >
                      <option value="">Sin preferencia</option>
                      {selectedVet.veterinarios.map((vet, index) => (
                        <option key={index} value={vet.nombre}>{vet.nombre}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Fecha Preferida</label>
                  <input 
                    type="date" 
                    className="form-control"
                    min={new Date().toISOString().split('T')[0]}
                    {...register('fechaPreferida')}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Horario Preferido</label>
                  <select 
                    className="form-select"
                    {...register('horarioPreferido')}
                  >
                    <option value="">Sin preferencia</option>
                    <option value="Mañana (9:00 - 12:00)">Mañana (9:00 - 12:00)</option>
                    <option value="Tarde (14:00 - 18:00)">Tarde (14:00 - 18:00)</option>
                    <option value="Noche (18:00 - 20:00)">Noche (18:00 - 20:00)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Motivo de la Consulta *</label>
                  <textarea 
                    className="form-control"
                    rows="3"
                    placeholder="Describe brevemente el motivo de la consulta..."
                    {...register('motivoConsulta', { required: 'El motivo de la consulta es requerido' })}
                  />
                  {errors.motivoConsulta && <span className="error">{errors.motivoConsulta.message}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Comentarios Adicionales</label>
                  <textarea 
                    className="form-control"
                    rows="2"
                    placeholder="Información adicional que consideres importante..."
                    {...register('comentarios')}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeAppointmentForm}>
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Enviar Solicitud
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VeterinaryServices;

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import './AppointmentRequest.css';
import AuthContext from '../context/AuthContext';

const AppointmentRequest = () => {
  const [formData, setFormData] = useState({
    // Datos del cliente
    datosCliente: {
      nombreCompleto: '',
      email: '',
      telefono: '',
      direccion: ''
    },
    // Datos de la mascota
    datosMascota: {
      nombre: '',
      especie: 'Perro',
      raza: '',
      edad: '',
      peso: '',
      sexo: 'Macho'
    },
    // Datos de la consulta
    tipoConsulta: 'Consulta General',
    motivoConsulta: '',
    fechaPreferida: '',
    horarioPreferido: 'Mañana',
    urgencia: 'Normal',
    observaciones: '',
    // Selección de veterinaria/veterinario
    veterinariaId: '',
    veterinarioAsociadoId: '',
    tipoAtencion: 'veterinaria' // 'veterinaria' o 'asociado'
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [veterinarias, setVeterinarias] = useState([]);
  const [veterinariosAsociados, setVeterinariosAsociados] = useState([]);
  const { user, isClient } = useContext(AuthContext);
  const [pets, setPets] = useState([]);
  const [selectedPetId, setSelectedPetId] = useState('');

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

  useEffect(() => {
    fetchVeterinarias();
    fetchVeterinariosAsociados();
  }, []);

  useEffect(() => {
    const fetchPets = async () => {
      if (!isClient || !isClient() || !user) return;
      try {
        const res = await axios.get(`${API_BASE_URL}/client/pets`);
        setPets(res.data || []);
      } catch (error) {
        console.error('Error fetching client pets:', error);
      }
    };
    fetchPets();
  }, [API_BASE_URL, isClient, user]);

  useEffect(() => {
    // Prellenar datos del propietario si es cliente logueado
    if (isClient && isClient() && user) {
      setFormData(prev => ({
        ...prev,
        datosCliente: {
          ...prev.datosCliente,
          nombreCompleto: user.nombreCompleto || prev.datosCliente.nombreCompleto,
          email: user.email || prev.datosCliente.email,
          telefono: user.telefono || prev.datosCliente.telefono
        }
      }));
    }
  }, [isClient, user]);

  const fetchVeterinarias = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/veterinarias`);
      setVeterinarias(response.data);
    } catch (error) {
      console.error('Error fetching veterinarias:', error);
      // Fallback data if API fails
      setVeterinarias([
        {
          _id: '1',
          nombre: 'Veterinaria San Martín',
          direccion: 'Av. San Martín 1234, Centro',
          veterinarios: [
            { nombre: 'Dr. Carlos Mendoza', especialidad: 'Medicina General y Nutrición BARF' },
            { nombre: 'Dra. Ana Rodríguez', especialidad: 'Cirugía y Traumatología' }
          ]
        }
      ]);
    }
  };

  const fetchVeterinariosAsociados = async () => {
    try {
      // This would be a separate API call for independent veterinarians
      // For now, we'll use empty array as this feature can be implemented later
      setVeterinariosAsociados([]);
    } catch (error) {
      console.error('Error fetching veterinarios asociados:', error);
      setVeterinariosAsociados([]);
    }
  };

  const tiposConsulta = [
    'Consulta General',
    'Vacunación',
    'Control de Salud',
    'Emergencia',
    'Cirugía',
    'Análisis Clínicos',
    'Consulta Nutricional BARF',
    'Seguimiento Tratamiento',
    'Consulta Dermatológica',
    'Consulta Oftalmológica',
    'Consulta Cardiológica',
    'Radiografías',
    'Ecografías'
  ];

  const especies = ['Perro', 'Gato', 'Otro'];
  const sexos = ['Macho', 'Hembra'];
  const horariosPreferidos = ['Mañana', 'Tarde', 'Cualquier horario'];
  const nivelesUrgencia = ['Normal', 'Urgente', 'Muy Urgente'];

  const handleSelectPet = (petId) => {
    setSelectedPetId(petId);
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;

    setFormData(prev => ({
      ...prev,
      datosMascota: {
        ...prev.datosMascota,
        nombre: pet.nombre || prev.datosMascota.nombre,
        especie: pet.especie || prev.datosMascota.especie,
        raza: pet.raza || prev.datosMascota.raza,
        edad: pet.edad || prev.datosMascota.edad,
        peso: pet.peso || prev.datosMascota.peso
      }
    }));
  };

  const handleInputChange = (section, field, value) => {
    if (section) {
      setFormData(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[field] || (section && errors[`${section}.${field}`])) {
      const newErrors = { ...errors };
      delete newErrors[field];
      delete newErrors[`${section}.${field}`];
      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar datos del cliente
    if (!formData.datosCliente.nombreCompleto.trim()) {
      newErrors['datosCliente.nombreCompleto'] = 'El nombre completo es requerido';
    }
    if (!formData.datosCliente.email.trim()) {
      newErrors['datosCliente.email'] = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.datosCliente.email)) {
      newErrors['datosCliente.email'] = 'El email no es válido';
    }
    if (!formData.datosCliente.telefono.trim()) {
      newErrors['datosCliente.telefono'] = 'El teléfono es requerido';
    }

    // Validar datos de la mascota
    if (!formData.datosMascota.nombre.trim()) {
      newErrors['datosMascota.nombre'] = 'El nombre de la mascota es requerido';
    }
    if (!formData.datosMascota.raza.trim()) {
      newErrors['datosMascota.raza'] = 'La raza es requerida';
    }
    if (!formData.datosMascota.edad) {
      newErrors['datosMascota.edad'] = 'La edad es requerida';
    } else if (isNaN(formData.datosMascota.edad) || formData.datosMascota.edad <= 0) {
      newErrors['datosMascota.edad'] = 'La edad debe ser un número válido';
    }
    if (!formData.datosMascota.peso) {
      newErrors['datosMascota.peso'] = 'El peso es requerido';
    } else if (isNaN(formData.datosMascota.peso) || formData.datosMascota.peso <= 0) {
      newErrors['datosMascota.peso'] = 'El peso debe ser un número válido';
    }

    // Validar datos de la consulta
    if (!formData.motivoConsulta.trim()) {
      newErrors['motivoConsulta'] = 'El motivo de la consulta es requerido';
    }
    if (!formData.fechaPreferida) {
      newErrors['fechaPreferida'] = 'La fecha preferida es requerida';
    } else {
      const selectedDate = new Date(formData.fechaPreferida);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors['fechaPreferida'] = 'La fecha no puede ser anterior a hoy';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/appointments`, {
        datosCliente: {
          nombreCompleto: formData.datosCliente.nombreCompleto,
          telefono: formData.datosCliente.telefono,
          email: formData.datosCliente.email
        },
        datosMascota: {
          nombre: formData.datosMascota.nombre,
          especie: formData.datosMascota.especie,
          raza: formData.datosMascota.raza,
          edad: parseFloat(formData.datosMascota.edad),
          peso: parseFloat(formData.datosMascota.peso)
        },
        tipoConsulta: formData.tipoConsulta,
        motivoConsulta: formData.motivoConsulta,
        fechaPreferida: formData.fechaPreferida,
        horarioPreferido: formData.horarioPreferido,
        urgencia: formData.urgencia,
        veterinariaId: formData.veterinariaId,
        veterinarioAsociadoId: formData.veterinarioAsociadoId,
        tipoAtencion: formData.tipoAtencion
      });

      if (response.status === 201) {
        setSubmitted(true);
      }
    } catch (error) {
      console.error('Error enviando solicitud:', error);
      alert('Error al enviar la solicitud. Por favor, inténtelo nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      datosCliente: {
        nombreCompleto: '',
        email: '',
        telefono: '',
        direccion: ''
      },
      datosMascota: {
        nombre: '',
        especie: 'Perro',
        raza: '',
        edad: '',
        peso: '',
        sexo: 'Macho'
      },
      tipoConsulta: 'Consulta General',
      motivoConsulta: '',
      fechaPreferida: '',
      horarioPreferido: 'Mañana',
      urgencia: 'Normal',
      observaciones: '',
      veterinariaId: '',
      veterinarioAsociadoId: '',
      tipoAtencion: 'veterinaria'
    });
    setSubmitted(false);
    setErrors({});
  };

  if (submitted) {
    return (
      <div className="appointment-request">
        <div className="container">
          <div className="success-message">
            <div className="success-icon">✅</div>
            <h2>¡Solicitud Enviada Exitosamente!</h2>
            <p>
              Hemos recibido tu solicitud de turno para <strong>{formData.datosMascota.nombre}</strong>.
              Te contactaremos pronto para confirmar la fecha y hora de la consulta.
            </p>
            <div className="success-details">
              <div className="detail-item">
                <strong>Tipo de consulta:</strong> {formData.tipoConsulta}
              </div>
              <div className="detail-item">
                <strong>Fecha preferida:</strong> {new Date(formData.fechaPreferida).toLocaleDateString('es-AR')}
              </div>
              <div className="detail-item">
                <strong>Horario preferido:</strong> {formData.horarioPreferido}
              </div>
              {formData.urgencia !== 'Normal' && (
                <div className="detail-item urgency">
                  <strong>Urgencia:</strong> {formData.urgencia}
                </div>
              )}
              {formData.tipoAtencion === 'veterinaria' && formData.veterinariaId && (
              <div className="detail-item">
                <strong>Veterinaria:</strong> {veterinarias.find(v => v._id === formData.veterinariaId)?.nombre || 'No especificada'}
              </div>
              )}
              {formData.tipoAtencion === 'asociado' && formData.veterinarioAsociadoId && (
                <div className="detail-item">
                <strong>Veterinario Asociado:</strong> {veterinariosAsociados.find(v => v.id === formData.veterinarioAsociadoId)?.nombre || 'No especificado'}
            </div>
            )}
            </div>
            <div className="success-actions">
              <button onClick={resetForm} className="btn-primary">
                Solicitar Otro Turno
              </button>
              <button onClick={() => window.location.href = '/'} className="btn-secondary">
                Volver al Inicio
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="appointment-request">
      <div className="container">
        <div className="page-header">
          <h1>Solicitar Turno Veterinario</h1>
          <p>Complete el formulario para solicitar un turno para su mascota</p>
        </div>

        <form onSubmit={handleSubmit} className="appointment-form">
          {/* Datos del Cliente */}
          <div className="form-section">
            <h3>Datos del Propietario</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="nombreCompleto">Nombre Completo *</label>
                <input
                  type="text"
                  id="nombreCompleto"
                  value={formData.datosCliente.nombreCompleto}
                  onChange={(e) => handleInputChange('datosCliente', 'nombreCompleto', e.target.value)}
                  className={errors['datosCliente.nombreCompleto'] ? 'error' : ''}
                  placeholder="Ingrese su nombre completo"
                />
                {errors['datosCliente.nombreCompleto'] && (
                  <span className="error-message">{errors['datosCliente.nombreCompleto']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  value={formData.datosCliente.email}
                  onChange={(e) => handleInputChange('datosCliente', 'email', e.target.value)}
                  className={errors['datosCliente.email'] ? 'error' : ''}
                  placeholder="ejemplo@email.com"
                />
                {errors['datosCliente.email'] && (
                  <span className="error-message">{errors['datosCliente.email']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="telefono">Teléfono *</label>
                <input
                  type="tel"
                  id="telefono"
                  value={formData.datosCliente.telefono}
                  onChange={(e) => handleInputChange('datosCliente', 'telefono', e.target.value)}
                  className={errors['datosCliente.telefono'] ? 'error' : ''}
                  placeholder="+54 9 11 1234-5678"
                />
                {errors['datosCliente.telefono'] && (
                  <span className="error-message">{errors['datosCliente.telefono']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="direccion">Dirección</label>
                <input
                  type="text"
                  id="direccion"
                  value={formData.datosCliente.direccion}
                  onChange={(e) => handleInputChange('datosCliente', 'direccion', e.target.value)}
                  placeholder="Dirección completa"
                />
              </div>
            </div>
          </div>

          {/* Datos de la Mascota */}
          {isClient && isClient() && pets.length > 0 && (
            <div className="form-section">
              <h3>Mascotas Registradas</h3>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Seleccionar Mascota</label>
                  <select
                    value={selectedPetId}
                    onChange={(e) => handleSelectPet(e.target.value)}
                  >
                    <option value="">Elegir mascota...</option>
                    {pets.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} ({p.especie})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="form-section">
            <h3>Datos de la Mascota</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="nombreMascota">Nombre de la Mascota *</label>
                <input
                  type="text"
                  id="nombreMascota"
                  value={formData.datosMascota.nombre}
                  onChange={(e) => handleInputChange('datosMascota', 'nombre', e.target.value)}
                  className={errors['datosMascota.nombre'] ? 'error' : ''}
                  placeholder="Nombre de su mascota"
                />
                {errors['datosMascota.nombre'] && (
                  <span className="error-message">{errors['datosMascota.nombre']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="especie">Especie *</label>
                <select
                  id="especie"
                  value={formData.datosMascota.especie}
                  onChange={(e) => handleInputChange('datosMascota', 'especie', e.target.value)}
                >
                  {especies.map(especie => (
                    <option key={especie} value={especie}>{especie}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="raza">Raza *</label>
                <input
                  type="text"
                  id="raza"
                  value={formData.datosMascota.raza}
                  onChange={(e) => handleInputChange('datosMascota', 'raza', e.target.value)}
                  className={errors['datosMascota.raza'] ? 'error' : ''}
                  placeholder="Raza de la mascota"
                />
                {errors['datosMascota.raza'] && (
                  <span className="error-message">{errors['datosMascota.raza']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="sexo">Sexo *</label>
                <select
                  id="sexo"
                  value={formData.datosMascota.sexo}
                  onChange={(e) => handleInputChange('datosMascota', 'sexo', e.target.value)}
                >
                  {sexos.map(sexo => (
                    <option key={sexo} value={sexo}>{sexo}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="edad">Edad (años) *</label>
                <input
                  type="number"
                  id="edad"
                  step="0.1"
                  min="0"
                  value={formData.datosMascota.edad}
                  onChange={(e) => handleInputChange('datosMascota', 'edad', e.target.value)}
                  className={errors['datosMascota.edad'] ? 'error' : ''}
                  placeholder="Ej: 2.5"
                />
                {errors['datosMascota.edad'] && (
                  <span className="error-message">{errors['datosMascota.edad']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="peso">Peso (kg) *</label>
                <input
                  type="number"
                  id="peso"
                  step="0.1"
                  min="0"
                  value={formData.datosMascota.peso}
                  onChange={(e) => handleInputChange('datosMascota', 'peso', e.target.value)}
                  className={errors['datosMascota.peso'] ? 'error' : ''}
                  placeholder="Ej: 15.5"
                />
                {errors['datosMascota.peso'] && (
                  <span className="error-message">{errors['datosMascota.peso']}</span>
                )}
              </div>
            </div>
          </div>

          {/* Datos de la Consulta */}
          <div className="form-section">
            <h3>Detalles de la Consulta</h3>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="tipoConsulta">Tipo de Consulta *</label>
                <select
                  id="tipoConsulta"
                  value={formData.tipoConsulta}
                  onChange={(e) => handleInputChange(null, 'tipoConsulta', e.target.value)}
                >
                  {tiposConsulta.map(tipo => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="urgencia">Nivel de Urgencia *</label>
                <select
                  id="urgencia"
                  value={formData.urgencia}
                  onChange={(e) => handleInputChange(null, 'urgencia', e.target.value)}
                >
                  {nivelesUrgencia.map(nivel => (
                    <option key={nivel} value={nivel}>{nivel}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="fechaPreferida">Fecha Preferida *</label>
                <input
                  type="date"
                  id="fechaPreferida"
                  value={formData.fechaPreferida}
                  onChange={(e) => handleInputChange(null, 'fechaPreferida', e.target.value)}
                  className={errors['fechaPreferida'] ? 'error' : ''}
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors['fechaPreferida'] && (
                  <span className="error-message">{errors['fechaPreferida']}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="horarioPreferido">Horario Preferido *</label>
                <select
                  id="horarioPreferido"
                  value={formData.horarioPreferido}
                  onChange={(e) => handleInputChange(null, 'horarioPreferido', e.target.value)}
                >
                  {horariosPreferidos.map(horario => (
                    <option key={horario} value={horario}>{horario}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="motivoConsulta">Motivo de la Consulta *</label>
              <textarea
                id="motivoConsulta"
                value={formData.motivoConsulta}
                onChange={(e) => handleInputChange(null, 'motivoConsulta', e.target.value)}
                className={errors['motivoConsulta'] ? 'error' : ''}
                placeholder="Describa detalladamente el motivo de la consulta, síntomas observados, etc."
                rows="4"
              />
              {errors['motivoConsulta'] && (
                <span className="error-message">{errors['motivoConsulta']}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label htmlFor="observaciones">Observaciones Adicionales</label>
              <textarea
                id="observaciones"
                value={formData.observaciones}
                onChange={(e) => handleInputChange(null, 'observaciones', e.target.value)}
                placeholder="Cualquier información adicional que considere relevante..."
                rows="3"
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="tipoAtencion">Tipo de Atención *</label>
              <select
                id="tipoAtencion"
                value={formData.tipoAtencion}
                onChange={(e) => handleInputChange(null, 'tipoAtencion', e.target.value)}
              >
                <option value="veterinaria">Veterinaria</option>
                <option value="asociado">Veterinario Asociado</option>
              </select>
            </div>

            {formData.tipoAtencion === 'veterinaria' && (
              <div className="form-group full-width">
                <label htmlFor="veterinariaId">Veterinaria *</label>
                <select
                  id="veterinariaId"
                  value={formData.veterinariaId}
                  onChange={(e) => handleInputChange(null, 'veterinariaId', e.target.value)}
                >
                  <option value="">Seleccione una veterinaria</option>
                  {veterinarias.map(veterinaria => (
                    <option key={veterinaria._id} value={veterinaria._id}>{veterinaria.nombre}</option>
                  ))}
                </select>
              </div>
            )}

            {formData.tipoAtencion === 'asociado' && (
              <div className="form-group full-width">
                <label htmlFor="veterinarioAsociadoId">Veterinario Asociado *</label>
                <select
                  id="veterinarioAsociadoId"
                  value={formData.veterinarioAsociadoId}
                  onChange={(e) => handleInputChange(null, 'veterinarioAsociadoId', e.target.value)}
                >
                  <option value="">Seleccione un veterinario asociado</option>
                  {veterinariosAsociados.map(veterinario => (
                    <option key={veterinario.id} value={veterinario.id}>{veterinario.nombre}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" onClick={resetForm} className="btn-secondary">
              Limpiar Formulario
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Enviando...' : 'Solicitar Turno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentRequest;

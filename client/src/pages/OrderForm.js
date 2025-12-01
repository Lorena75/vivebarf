import React, { useState, useEffect, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import axios from 'axios';
import './OrderForm.css';
import AuthContext from '../context/AuthContext';


const OrderForm = () => {
  const { register, handleSubmit, watch, formState: { errors }, reset, setFocus, getValues } = useForm();
  const [loading, setLoading] = useState(false);
  const [veterinarias, setVeterinarias] = useState([]);
  const [fromReminder, setFromReminder] = useState(false);
  const { user, isClient } = useContext(AuthContext);
  const [pets, setPets] = useState([]);
  const [selectedPetId, setSelectedPetId] = useState('');

  const watchDeliveryMethod = watch('deliveryMethod');
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

useEffect(() => {
  fetchVeterinarias();
}, []);

useEffect(() => {
  const fetchPets = async () => {
    if (!isClient || !isClient() || !user) return;
    try {
      const res = await axios.get(`${API_BASE_URL.replace('/api','')}/api/client/pets`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setPets(res.data || []);
    } catch (error) {
      console.error('Error fetching client pets:', error);
    }
  };
  fetchPets();
}, [API_BASE_URL, isClient, user]);

const fetchVeterinarias = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/veterinarias`);
    setVeterinarias(response.data);
  } catch (error) {
    console.error('Error fetching veterinarias:', error);
  }
};

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const fromReminderParam = params.get('fromReminder');
  const orderId = params.get('orderId');

  if (fromReminderParam === '1' && orderId) {
    setFromReminder(true);

    const fetchOrderFromReminder = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/orders/${orderId}`);
        const order = response.data;

        // Mapear datos del pedido a los campos del formulario
        reset({
          nombreMascota: order.datosMascota?.nombre || '',
          especie: order.datosMascota?.especie || '',
          raza: order.datosMascota?.raza || '',
          peso: order.datosMascota?.peso || '',
          edad: order.datosMascota?.edad || '',
          condicionFisica: order.condicionFisica || '',
          condicionCorporal: order.condicionCorporal || '',
          comentario: order.comentario || '',
          cantidadViandas: order.cantidadViandas || '',
          deliveryMethod: order.deliveryMethod || '',
          direccion: order.datosCliente?.direccion || '',
          ciudad: order.datosCliente?.ciudad || '',
          codigoPostal: order.datosCliente?.codigoPostal || '',
          telefono: order.datosCliente?.telefono || '',
          sucursal: order.sucursal || '',
          telefonoContacto: order.telefonoContacto || '',
          nombreCompleto: order.datosCliente?.nombreCompleto || '',
          email: order.datosCliente?.email || ''
        });

        // En modo recordatorio, enfocamos en cantidad de viandas para que sea lo primero a editar
        setTimeout(() => setFocus('cantidadViandas'), 0);
      } catch (error) {
        console.error('Error cargando pedido desde recordatorio:', error);
        toast.error('No se pudo cargar el pedido original. Podés crear uno nuevo manualmente.');
      }
    };

    fetchOrderFromReminder();
  }
}, [API_BASE_URL, reset, setFocus]);
  
const especies = [
    'Canino',
    'Felino',
    'Otro'
  ];

  const razasPerro = [
    'Labrador', 'Golden Retriever', 'Pastor Alemán', 'Bulldog Francés', 
    'Beagle', 'Poodle', 'Rottweiler', 'Yorkshire Terrier', 'Chihuahua',
    'Border Collie', 'Husky Siberiano', 'Dálmata', 'Boxer', 'Mestizo', 'Otro'
  ];

  const razasGato = [
    'Persa', 'Siamés', 'Maine Coon', 'Ragdoll', 'British Shorthair',
    'Abisinio', 'Bengalí', 'Ruso Azul', 'Mestizo', 'Otro'
  ];

  const condicionesFisicas = [
    'Excelente',
    'Buena',
    'Regular',
    'Necesita atención especial',
    'En tratamiento veterinario'
  ];

  const condicionesCorporales = [
    'Muy Delgado',
    'Delgado', 
    'Óptimo',
    'Sobrepeso',
    'Obeso'
  ];

  const sucursales = [
    'Sucursal Centro - Av. Corrientes 1234',
    'Sucursal Norte - Av. Cabildo 5678',
    'Sucursal Sur - Av. Rivadavia 9012',
    'Sucursal Oeste - Av. Rivadavia 3456'
  ];

  

  const handleSelectPet = (petId) => {
    setSelectedPetId(petId);
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;

    const currentValues = getValues();
    reset({
      ...currentValues,
      nombreMascota: pet.nombre || currentValues.nombreMascota || '',
      especie: pet.especie || currentValues.especie || '',
      raza: pet.raza || currentValues.raza || '',
      peso: pet.peso || currentValues.peso || '',
      edad: pet.edad || currentValues.edad || '',
      nombreCompleto: user?.nombreCompleto || currentValues.nombreCompleto || '',
      email: user?.email || currentValues.email || ''
    });
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      console.log('📤 Sending order data:', JSON.stringify(data, null, 2));
      await axios.post('/api/orders', data);
      toast.success('¡Pedido creado exitosamente! Te contactaremos pronto.');
      // Reset form after successful submission
      reset();
    } catch (error) {
      toast.error('Error al crear el pedido. Por favor intenta nuevamente.');
      console.error('❌ Order submission error:', error);
      if (error.response?.data) {
        console.error('❌ Server response:', error.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="order-form-page">
      <div className="container">
        <div className="order-form-header">
          <h1>Crear Nuevo Pedido</h1>
          <p>Completa la información de tu mascota para crear un pedido personalizado</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="order-form">
          {/* Pet Information */}
          {isClient && isClient() && pets.length > 0 && (
            <div className="card">
              <h2>Mascotas Registradas</h2>
              <p>Seleccioná una de tus mascotas para prellenar el formulario.</p>
              <div className="form-group">
                <select
                  className="form-select"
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
          )}

          <div className="card">
            <h2>Información de tu Mascota</h2>
            
            <div className="form-group">
              <label className="form-label">Nombre de la Mascota *</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="Ej: Max, Luna, Rocky..."
                {...register('nombreMascota', { required: 'El nombre de la mascota es requerido' })}
              />
              {errors.nombreMascota && <span className="error">{errors.nombreMascota.message}</span>}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Especie *</label>
                <select 
                  className="form-select"
                  {...register('especie', { required: 'La especie es requerida' })}
                >
                  <option value="">Selecciona la especie</option>
                  {especies.map(especie => (
                    <option key={especie} value={especie}>{especie}</option>
                  ))}
                </select>
                {errors.especie && <span className="error">{errors.especie.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Raza *</label>
                <select 
                  className="form-select"
                  {...register('raza', { required: 'La raza es requerida' })}
                >
                  <option value="">Selecciona la raza</option>
                  {watch('especie') === 'Canino' && razasPerro.map(raza => (
                    <option key={raza} value={raza}>{raza}</option>
                  ))}
                  {watch('especie') === 'Felino' && razasGato.map(raza => (
                    <option key={raza} value={raza}>{raza}</option>
                  ))}
                  {watch('especie') === 'Otro' && (
                    <option value="Otro">Otro</option>
                  )}
                </select>
                {errors.raza && <span className="error">{errors.raza.message}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Peso (kg) *</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="form-control"
                  placeholder="Ej: 15.5"
                  {...register('peso', { 
                    required: 'El peso es requerido',
                    min: { value: 0.1, message: 'El peso debe ser mayor a 0' }
                  })}
                />
                {errors.peso && <span className="error">{errors.peso.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Edad *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Ej: 2 años, 6 meses"
                  {...register('edad', { required: 'La edad es requerida' })}
                />
                {errors.edad && <span className="error">{errors.edad.message}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Condición Física *</label>
                <select 
                  className="form-select"
                  {...register('condicionFisica', { required: 'La condición física es requerida' })}
                >
                  <option value="">Selecciona la condición física</option>
                  {condicionesFisicas.map(condicion => (
                    <option key={condicion} value={condicion}>{condicion}</option>
                  ))}
                </select>
                {errors.condicionFisica && <span className="error">{errors.condicionFisica.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Condición Corporal</label>
                <select 
                  className="form-select"
                  {...register('condicionCorporal')}
                >
                  <option value="">Selecciona la condición corporal</option>
                  {condicionesCorporales.map(condicion => (
                    <option key={condicion} value={condicion}>{condicion}</option>
                  ))}
                </select>
                <small className="form-text">Opcional - Ayuda a calcular la porción recomendada</small>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Comentarios Adicionales</label>
              <textarea 
                className="form-control"
                rows="3"
                placeholder="Alergias, preferencias, información adicional..."
                {...register('comentario')}
              />
            </div>
          </div>

          {/* Veterinary Clinic Selection */}
          <div className="card">
            <h2>Veterinaria Preferida</h2>
            <div className="form-group">
              <label className="form-label">Seleccionar Veterinaria (Opcional)</label>
              <select 
                className="form-select"
                {...register('veterinariaId')}
              >
                <option value="">Sin preferencia</option>
                {veterinarias.map(vet => (
                  <option key={vet._id} value={vet._id}>
                    {vet.nombre} - {vet.direccion}
                  </option>
                ))}
              </select>
              <small className="form-help">
                Selecciona una veterinaria si tienes preferencia para el seguimiento nutricional
              </small>
            </div>
          </div>

          {/* Order Details */}
          <div className="card">
            <h2>Detalles del Pedido</h2>
            
            <div className="form-group">
              <label className="form-label">Cantidad de Viandas *</label>
              <input 
                type="number" 
                min="1"
                className="form-control"
                placeholder="Ej: 14 (para 2 semanas)"
                {...register('cantidadViandas', { 
                  required: 'La cantidad de viandas es requerida',
                  min: { value: 1, message: 'Debe ser al menos 1 vianda' }
                })}
              />
              {errors.cantidadViandas && <span className="error">{errors.cantidadViandas.message}</span>}
            </div>


            <div className="form-group">
              <label className="form-label">Método de Entrega *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input 
                    type="radio" 
                    value="domicilio"
                    {...register('deliveryMethod', { required: 'Selecciona un método de entrega' })}
                  />
                  <span>🚚 Envío a Domicilio</span>
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    value="sucursal"
                    {...register('deliveryMethod', { required: 'Selecciona un método de entrega' })}
                  />
                  <span>🏪 Retiro en Sucursal</span>
                </label>
              </div>
              {errors.deliveryMethod && <span className="error">{errors.deliveryMethod.message}</span>}
            </div>

            {/* Delivery Address Fields */}
            {watchDeliveryMethod === 'domicilio' && (
              <div className="delivery-fields">
                <h3>Información de Entrega</h3>
                <div className="form-group">
                  <label className="form-label">Dirección Completa *</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Calle, número, piso, departamento"
                    {...register('direccion', { 
                      required: watchDeliveryMethod === 'domicilio' ? 'La dirección es requerida' : false 
                    })}
                  />
                  {errors.direccion && <span className="error">{errors.direccion.message}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Ciudad *</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Ciudad"
                      {...register('ciudad', { 
                        required: watchDeliveryMethod === 'domicilio' ? 'La ciudad es requerida' : false 
                      })}
                    />
                    {errors.ciudad && <span className="error">{errors.ciudad.message}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Código Postal *</label>
                    <input 
                      type="text" 
                      className="form-control"
                      placeholder="Código postal"
                      {...register('codigoPostal', { 
                        required: watchDeliveryMethod === 'domicilio' ? 'El código postal es requerido' : false 
                      })}
                    />
                    {errors.codigoPostal && <span className="error">{errors.codigoPostal.message}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Teléfono *</label>
                  <input 
                    type="tel" 
                    className="form-control"
                    placeholder="Número de teléfono"
                    {...register('telefono', { 
                      required: watchDeliveryMethod === 'domicilio' ? 'El teléfono es requerido' : false 
                    })}
                  />
                  {errors.telefono && <span className="error">{errors.telefono.message}</span>}
                </div>
              </div>
            )}

            {/* Branch Selection */}
            {watchDeliveryMethod === 'sucursal' && (
              <div className="branch-selection">
                <h3>Seleccionar Sucursal</h3>
                <div className="form-group">
                  <label className="form-label">Sucursal *</label>
                  <select 
                    className="form-select"
                    {...register('sucursal', { 
                      required: watchDeliveryMethod === 'sucursal' ? 'Selecciona una sucursal' : false 
                    })}
                  >
                    <option value="">Selecciona una sucursal</option>
                    {sucursales.map(sucursal => (
                      <option key={sucursal} value={sucursal}>{sucursal}</option>
                    ))}
                  </select>
                  {errors.sucursal && <span className="error">{errors.sucursal.message}</span>}
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div className="card">
            <h2>Información de Contacto</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nombre Completo *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="Tu nombre completo"
                  {...register('nombreCompleto', { required: 'El nombre es requerido' })}
                />
                {errors.nombreCompleto && <span className="error">{errors.nombreCompleto.message}</span>}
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
            </div>

            {watchDeliveryMethod !== 'domicilio' && (
              <div className="form-group">
                <label className="form-label">Teléfono de Contacto *</label>
                <input 
                  type="tel" 
                  className="form-control"
                  placeholder="Número de teléfono"
                  {...register('telefonoContacto', { 
                    required: watchDeliveryMethod !== 'domicilio' ? 'El teléfono es requerido' : false 
                  })}
                />
                {errors.telefonoContacto && <span className="error">{errors.telefonoContacto.message}</span>}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary btn-large"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Procesando...
                </>
              ) : (
                'Crear Pedido'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;

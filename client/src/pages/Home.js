import React from 'react';
import { Link } from 'react-router-dom';
import Carousel from '../components/Carousel';
import './Home.css';

// Imágenes para el carrusel
const carouselImages = [
  '/images/Perrito.png',
  '/images/Gatito.png',
  '/images/GatitoyPerrito.png'
];

const Home = () => {
  return (
    <div className="home">
      <div className="container">
        {/* Carousel Section */}
        <section className="hero-carousel">
          <Carousel images={carouselImages} />
        </section>

        {/* Icon Navigation Section */}
        <section className="icon-nav">
          <Link to="/turno" className="icon-link">
            <img src="/icons/homeopatia.png" alt="Servicios Veterinarios" className="icon-image" />
            <span>Homeopatía</span>
          </Link>
          <Link to="/pedido" className="icon-link">
            <img src="/icons/barf.png" alt="Realizar Pedido" className="icon-image" />
            <span>Dieta BARF</span>
          </Link>
        </section>


        {/* Why Choose Us */}
        <section className="why-choose-us">
          <h2>¿Por qué elegir Vive Barf?</h2>
          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">🌿</div>
              <h4>100% Natural</h4>
              <p>Sin conservantes artificiales, solo ingredientes frescos y naturales</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🎯</div>
              <h4>Personalizado</h4>
              <p>Calculado según especie, raza, peso, edad y condición corporal</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🚚</div>
              <h4>Entrega Rápida</h4>
              <p>Entrega a domicilio o retiro en sucursales asociadas</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">💚</div>
              <h4>Salud Garantizada</h4>
              <p>Mejora visible en salud, pelaje y energía de tu mascota</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🏥</div>
              <h4>Red Veterinaria</h4>
              <p>Respaldado por profesionales veterinarios especializados</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📱</div>
              <h4>Seguimiento Digital</h4>
              <p>Recordatorios y seguimiento del plan nutricional de tu mascota</p>
            </div>
          </div>
        </section> 
        </div>   
    </div>
  );
};

export default Home;

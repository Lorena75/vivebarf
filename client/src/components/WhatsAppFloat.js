import React from 'react';

const WhatsAppFloat = () => {
  const handleWhatsAppClick = () => {
    const phoneNumber = "5493541330284";
    const message = "¡Hola! Me interesa consultar sobre los productos BARF de Vive Barf.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <button
      onClick={handleWhatsAppClick}
      className="whatsapp-float-button"
    >
      <span className="whatsapp-icon">W</span>
      <span className="whatsapp-text">Consulta por WhatsApp</span>
    </button>
  );
};

export default WhatsAppFloat;

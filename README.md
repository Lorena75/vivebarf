# 🐕 Vive Barf - Sistema de Gestión de Pedidos

Sistema completo de gestión de pedidos para alimentos BARF con panel de administración, notificaciones automáticas y gestión de usuarios.

## 🚀 Características Principales

### ✅ Funcionalidades Implementadas
- **🔐 Sistema de Autenticación**: Login y registro de usuarios con roles
- **📦 Gestión de Pedidos**: Creación, visualización y confirmación de pedidos
- **🛠️ Panel de Administración**: Interfaz completa con tabs para diferentes funciones
- **📧 Notificaciones Email**: Envío automático de emails con nodemailer
- **📱 Notificaciones WhatsApp**: Integración con WhatsApp Business API
- **👥 Gestión de Usuarios**: Roles de Administrador, Veterinario Asociado y Cliente
- **🎨 Interfaz Moderna**: UI responsive con paleta de colores profesional

### 🔄 Panel de Administración
1. **📦 Pedidos**: Gestión completa de pedidos con filtros y confirmación
2. **📋 Historia Clínica**: Placeholder para gestión de historiales médicos
3. **⚙️ ABM Parámetros**: Placeholder para administración de parámetros del sistema

## 🛠️ Instalación y Configuración

### Prerrequisitos
- Node.js (v14 o superior)
- npm o yarn
- Cuenta de Gmail para notificaciones email
- (Opcional) WhatsApp Business API para notificaciones WhatsApp

### 1. Configuración del Backend

```bash
cd server
npm install
```

#### Configurar variables de entorno (.env):
```env
# Server Configuration
PORT=5001
NODE_ENV=development

# Email Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=lorenadalvarez25@gmail.com
SMTP_PASS=your-gmail-app-password

# Admin Configuration
ADMIN_EMAIL=lorenadalvarez25@gmail.com
ADMIN_PHONE=5493541330284

# WhatsApp API Configuration (opcional)
WHATSAPP_API_URL=https://graph.facebook.com/v17.0/+5493541330284
WHATSAPP_TOKEN=your-whatsapp-token

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key
```

### 2. Configuración del Frontend

```bash
cd client
npm install
```

### 3. Iniciar el Sistema

#### Backend (Terminal 1):
```bash
cd server
node simple-start.js
```

#### Frontend (Terminal 2):
```bash
cd client
npm start
```

## 🧪 Pruebas del Sistema

Ejecuta el script de pruebas para verificar todas las funcionalidades:

```bash
node test-system.js
```

Este script probará:
- ✅ Health check del servidor
- ✅ Login de administrador
- ✅ Creación de pedidos con notificaciones
- ✅ Obtención de lista de pedidos
- ✅ Confirmación de entregas
- ✅ Registro de nuevos usuarios

## 👤 Usuarios de Prueba

### Administrador
- **Email**: `lorenadalvarez25@gmail.com`
- **Contraseña**: `Admin01`
- **Permisos**: Acceso completo al panel de administración

## 📧 Configuración de Notificaciones

### Email (Gmail)
1. Habilita la verificación en 2 pasos en tu cuenta de Gmail
2. Genera una contraseña de aplicación específica
3. Configura `SMTP_PASS` en el archivo `.env` con esta contraseña

### WhatsApp Business API
1. Configura una cuenta de WhatsApp Business
2. Obtén el token de acceso de Meta Business
3. Configura `WHATSAPP_TOKEN` en el archivo `.env`

## 🎯 Uso del Sistema

### Para Clientes
1. **Registro**: Crear cuenta nueva o usar cuenta existente
2. **Pedido**: Completar formulario con datos de la mascota
3. **Seguimiento**: Recibir notificaciones por email y WhatsApp

### Para Administradores
1. **Login**: Acceder con credenciales de administrador
2. **Panel Admin**: Gestionar pedidos desde el menú "Panel Admin"
3. **Filtros**: Usar filtros para ver pedidos por estado
4. **Confirmación**: Confirmar entregas con un clic
5. **Tabs**: Navegar entre Pedidos, Historia Clínica y Parámetros

## 🔧 Estructura del Proyecto

```
windsurf-project/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/     # Componentes reutilizables
│   │   ├── pages/          # Páginas principales
│   │   ├── context/        # Context API (Auth)
│   │   └── ...
├── server/                 # Backend Node.js
│   ├── routes/             # Rutas de la API
│   ├── services/           # Servicios (email, WhatsApp)
│   ├── models/             # Modelos de datos
│   ├── simple-start.js     # Servidor simplificado
│   └── ...
├── test-system.js          # Script de pruebas
└── README.md
```

## 🚨 Solución de Problemas

### Puerto 5001 ocupado
```bash
# Encontrar proceso usando el puerto
lsof -ti:5001

# Terminar proceso
lsof -ti:5001 | xargs kill -9
```

### Error de nodemailer
Verifica que `SMTP_PASS` esté configurado con la contraseña de aplicación de Gmail.

### Problemas de CORS
El servidor está configurado para aceptar requests desde `http://localhost:3000`.

## 🔮 Próximas Funcionalidades

### Historia Clínica
- Registro de consultas veterinarias
- Seguimiento de tratamientos
- Historial de vacunas
- Notas médicas

### ABM Parámetros
- Configuración de fórmulas nutricionales
- Gestión de condiciones corporales
- Administración de precios
- Parámetros del sistema

## 📞 Soporte

Para soporte técnico, contacta a: `lorenadalvarez25@gmail.com`

---

**Estado del Sistema**: ✅ Completamente funcional
**Última actualización**: Agosto 2024

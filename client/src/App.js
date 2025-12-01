import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Home from './pages/Home';
import OrderForm from './pages/OrderForm';
import AdminPanel from './pages/AdminPanel';
import PetHistory from './pages/PetHistory';
import VeterinaryServices from './pages/VeterinaryServices';
import Login from './pages/Login';
import AppointmentRequest from './pages/AppointmentRequest';
import WhatsAppFloat from './components/WhatsAppFloat';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ClientMedicalHistory from './pages/ClientMedicalHistory'; // si aún no lo importaste

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/pedido" element={<OrderForm />} />
              <Route path="/turno" element={<AppointmentRequest />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/admin/mascotas" element={<PetHistory />} />
              <Route path="/veterinarias" element={<VeterinaryServices />} />
              <Route path="/mis-historias" element={<ClientMedicalHistory />} />
              <Route path="/olvide-password" element={<ForgotPassword />} />
              <Route path="/restablecer-password" element={<ResetPassword />} />
            </Routes>
          </main>
          <WhatsAppFloat />
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

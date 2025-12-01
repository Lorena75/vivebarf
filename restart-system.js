const { spawn, exec } = require('child_process');
const path = require('path');

console.log('🔍 REINICIANDO SISTEMA VIVE BARF');
console.log('='.repeat(40));

// Función para ejecutar comandos
const execCommand = (command) => {
  return new Promise((resolve) => {
    exec(command, (error, stdout, stderr) => {
      resolve({ error, stdout, stderr });
    });
  });
};

const restartSystem = async () => {
  console.log('1️⃣ Terminando procesos existentes...');
  await execCommand('pkill -f "node.*index.js"');
  await execCommand('pkill -f "react-scripts"');
  await execCommand('pkill -f "npm.*start"');
  
  // Esperar un momento
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  console.log('2️⃣ Iniciando servidor backend (puerto 5001)...');
  const serverProcess = spawn('npm', ['start'], {
    cwd: path.join(__dirname, 'server'),
    stdio: 'inherit',
    detached: false
  });
  
  // Esperar que el backend se inicie
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  console.log('3️⃣ Iniciando frontend (puerto 3000)...');
  const clientProcess = spawn('npm', ['start'], {
    cwd: path.join(__dirname, 'client'),
    stdio: 'inherit',
    detached: false
  });
  
  console.log('\n✅ SISTEMA REINICIADO');
  console.log('🌐 Frontend: http://localhost:3000');
  console.log('🔧 Backend: http://localhost:5001');
  console.log('👤 Admin: lorenadalvarez25@gmail.com / Admin01');
  
  // Manejar cierre
  process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servicios...');
    serverProcess.kill();
    clientProcess.kill();
    process.exit(0);
  });
};

restartSystem().catch(console.error);

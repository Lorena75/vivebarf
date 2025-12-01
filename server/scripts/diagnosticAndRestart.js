const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 DIAGNÓSTICO COMPLETO DEL SISTEMA VIVE BARF');
console.log('='.repeat(50));

// Función para ejecutar comandos
const execCommand = (command) => {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        resolve({ error: error.message, stdout: '', stderr });
      } else {
        resolve({ error: null, stdout, stderr });
      }
    });
  });
};

// Función para verificar puertos
const checkPort = async (port) => {
  const result = await execCommand(`lsof -i :${port}`);
  return result.stdout.length > 0;
};

// Función principal de diagnóstico
const runDiagnostic = async () => {
  console.log('\n1️⃣ Verificando puertos...');
  
  const port3000 = await checkPort(3000);
  const port5001 = await checkPort(5001);
  
  console.log(`   Puerto 3000 (Frontend): ${port3000 ? '✅ En uso' : '❌ Libre'}`);
  console.log(`   Puerto 5001 (Backend): ${port5001 ? '✅ En uso' : '❌ Libre'}`);
  
  console.log('\n2️⃣ Verificando procesos Node.js...');
  const nodeProcesses = await execCommand('ps aux | grep node | grep -v grep');
  if (nodeProcesses.stdout) {
    console.log('   Procesos Node.js encontrados:');
    console.log(nodeProcesses.stdout);
  } else {
    console.log('   ❌ No se encontraron procesos Node.js ejecutándose');
  }
  
  console.log('\n3️⃣ Verificando archivos de configuración...');
  
  // Verificar server/index.js
  const serverIndexPath = path.join(__dirname, '../index.js');
  if (fs.existsSync(serverIndexPath)) {
    const serverContent = fs.readFileSync(serverIndexPath, 'utf8');
    const portMatch = serverContent.match(/PORT.*=.*(\d+)/);
    console.log(`   Server puerto configurado: ${portMatch ? portMatch[1] : 'No encontrado'}`);
  }
  
  // Verificar client/package.json
  const clientPackagePath = path.join(__dirname, '../../client/package.json');
  if (fs.existsSync(clientPackagePath)) {
    const clientPackage = JSON.parse(fs.readFileSync(clientPackagePath, 'utf8'));
    console.log(`   Client proxy configurado: ${clientPackage.proxy || 'No configurado'}`);
  }
  
  console.log('\n4️⃣ Verificando modelo Order...');
  const orderModelPath = path.join(__dirname, '../models/Order.js');
  if (fs.existsSync(orderModelPath)) {
    const orderContent = fs.readFileSync(orderModelPath, 'utf8');
    const enumMatch = orderContent.match(/condicionCorporal:[\s\S]*?enum:\s*\[(.*?)\]/);
    if (enumMatch) {
      console.log(`   Enum condicionCorporal: ${enumMatch[1]}`);
    }
  }
  
  console.log('\n5️⃣ Matando procesos existentes...');
  await execCommand('pkill -f "node.*index.js"');
  await execCommand('pkill -f "react-scripts"');
  console.log('   ✅ Procesos terminados');
  
  console.log('\n6️⃣ Iniciando servidor backend...');
  const serverProcess = spawn('npm', ['start'], {
    cwd: path.join(__dirname, '..'),
    stdio: 'pipe',
    detached: false
  });
  
  serverProcess.stdout.on('data', (data) => {
    console.log(`[BACKEND] ${data.toString().trim()}`);
  });
  
  serverProcess.stderr.on('data', (data) => {
    console.error(`[BACKEND ERROR] ${data.toString().trim()}`);
  });
  
  // Esperar un poco para que el backend se inicie
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  console.log('\n7️⃣ Verificando que el backend esté funcionando...');
  try {
    const healthCheck = await execCommand('curl -s http://localhost:5001/api/health');
    if (healthCheck.stdout) {
      console.log('   ✅ Backend respondiendo correctamente');
      console.log(`   Respuesta: ${healthCheck.stdout}`);
    } else {
      console.log('   ❌ Backend no responde');
    }
  } catch (error) {
    console.log('   ❌ Error verificando backend:', error.message);
  }
  
  console.log('\n8️⃣ Iniciando frontend...');
  const clientProcess = spawn('npm', ['start'], {
    cwd: path.join(__dirname, '../../client'),
    stdio: 'pipe',
    detached: false
  });
  
  clientProcess.stdout.on('data', (data) => {
    console.log(`[FRONTEND] ${data.toString().trim()}`);
  });
  
  clientProcess.stderr.on('data', (data) => {
    console.error(`[FRONTEND ERROR] ${data.toString().trim()}`);
  });
  
  console.log('\n✅ DIAGNÓSTICO COMPLETO');
  console.log('='.repeat(50));
  console.log('🌐 Frontend: http://localhost:3000');
  console.log('🔧 Backend: http://localhost:5001');
  console.log('🏥 Health Check: http://localhost:5001/api/health');
  console.log('\n👤 Usuario Admin:');
  console.log('   Email: lorenadalvarez25@gmail.com');
  console.log('   Contraseña: Admin01');
  
  // Mantener el script corriendo
  process.on('SIGINT', () => {
    console.log('\n🛑 Deteniendo servicios...');
    serverProcess.kill();
    clientProcess.kill();
    process.exit(0);
  });
};

// Ejecutar diagnóstico
runDiagnostic().catch(console.error);

#!/bin/bash

echo "🚀 INICIANDO SISTEMA VIVE BARF AUTOMÁTICAMENTE"
echo "=============================================="

# Limpiar procesos existentes
echo "🧹 Limpiando procesos..."
pkill -f "node.*index.js" 2>/dev/null || true
pkill -f "npm.*start" 2>/dev/null || true
sleep 2

# Verificar puerto 5001
echo "🔍 Verificando puerto 5001..."
if lsof -i :5001 >/dev/null 2>&1; then
    echo "⚠️ Liberando puerto 5001..."
    lsof -ti :5001 | xargs kill -9 2>/dev/null || true
    sleep 2
fi

# Iniciar servidor backend
echo "🔧 Iniciando servidor backend..."
cd server
node index.js &
SERVER_PID=$!

echo "⏳ Esperando servidor (PID: $SERVER_PID)..."
sleep 8

# Verificar servidor
echo "🔍 Verificando servidor..."
for i in {1..15}; do
    if curl -s http://localhost:5001/api/health >/dev/null 2>&1; then
        echo "✅ Servidor funcionando en puerto 5001"
        break
    else
        echo "⏳ Intento $i/15..."
        sleep 2
    fi
    
    if [ $i -eq 15 ]; then
        echo "❌ Servidor no responde"
        kill $SERVER_PID 2>/dev/null || true
        exit 1
    fi
done

# Ejecutar pruebas
cd ..
echo ""
echo "🧪 EJECUTANDO PRUEBAS AUTOMÁTICAS"
echo "================================="
node test-system.js

echo ""
echo "✅ SISTEMA FUNCIONANDO"
echo "====================="
echo "🌐 Backend: http://localhost:5001"
echo "🏥 Health: http://localhost:5001/api/health"
echo "📋 Admin: lorenadalvarez25@gmail.com / Admin01"
echo ""
echo "Servidor PID: $SERVER_PID"
echo "Para detener: kill $SERVER_PID"

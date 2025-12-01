#!/bin/bash

echo "🔍 Iniciando diagnóstico y reinicio del backend..."

# Matar procesos existentes
echo "🛑 Terminando procesos Node.js existentes..."
pkill -f "node.*index.js" 2>/dev/null || true
pkill -f "npm.*start" 2>/dev/null || true

# Esperar un momento
sleep 2

echo "🚀 Iniciando servidor backend en puerto 5001..."
cd /Users/lorenaalvarez/CascadeProjects/windsurf-project/server
npm start

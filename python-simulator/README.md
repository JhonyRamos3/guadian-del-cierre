# 🐍 Simulador Python - Lavandería IoT

## 🚀 Inicio Rápido

### **Opción 1: Inicio Automático (Recomendado)**
```bash
python start_simulator.py
```

### **Opción 2: Inicio Manual**  
```bash
pip install -r requirements.txt
python api_server.py
```

### **Verificar Instalación**
```bash
python start_simulator.py --check
```

### **Demo de 60 Segundos**
```bash
python start_simulator.py --demo
```

---

## 📋 Requisitos

- **Python 3.8+**
- **Flask 2.3.3**
- **Flask-CORS 4.0.0**

```bash
pip install -r requirements.txt
```

---

## 🔗 URLs del Sistema

| Servicio | URL | Descripción |
|----------|-----|-------------|
| **API Principal** | http://localhost:5000 | Información general |
| **Estado Sistema** | http://localhost:5000/api/status | Estado en tiempo real |
| **Lista Equipos** | http://localhost:5000/api/equipment | 27 equipos IoT |
| **Sensores IoT** | http://localhost:5000/api/sensors | 30+ sensores |
| **Consumo Tiempo Real** | http://localhost:5000/api/consumption/realtime | Para webapp |

---

## 🎮 Conectar con WebApp

1. **Ejecutar simulador Python**:
   ```bash
   python start_simulator.py
   ```

2. **Abrir la WebApp**:
   - Abrir `../index.html` en el navegador
   - El sistema detecta automáticamente la conexión
   - Aparece el panel **"Control de Lavandería IoT"**

3. **¡Listo para usar!**
   - Control remoto de equipos
   - Visualización en tiempo real
   - Automatización inteligente

---

## 🏭 Equipos Simulados

### **Lavado y Secado**
- 🧺 **5 Lavadoras** (800W - 2200W)
- 🌪️ **4 Secadoras** (2000W - 3500W)
- Ciclos automáticos realistas

### **Iluminación Inteligente** 
- 💡 **6 Circuitos** automatizados
- Control por movimiento y luz natural
- Luces de emergencia críticas

### **Climatización**
- ❄️ **Aire Acondicionado** (2800W)
- 🌊 **2 Extractores** de humedad (350W c/u)
- Control inteligente por temperatura

### **Sistemas Críticos**
- 🔧 **Bomba de Agua** (750W)
- 🔥 **Calentador** (4000W)
- 💻 **Sistemas Informáticos**
- 🔒 **Seguridad y Cámaras**

---

## 📡 Sensores IoT

### **Ambientales**
- 🌡️ **Temperatura** por área
- 💧 **Humedad relativa**
- ☀️ **Luminosidad** natural/artificial

### **Ocupación**
- 🚶 **5 Sensores de movimiento**
- 👥 **Contador de personas**
- 📊 **Nivel de ocupación**

### **Eléctricos**
- ⚡ **5 Medidores** por circuito
- 📈 **Consumo total** en tiempo real
- 🚨 **Detección de picos**

### **Agua y Mantenimiento**
- 🚰 **Flujo y presión** de agua
- 📳 **Vibración** de equipos
- 🔧 **Alertas preventivas**

---

## 🎛️ Control Remoto

### **Desde la WebApp**
```javascript
// Los controles aparecen automáticamente:
• 💡 Encender/Apagar Iluminación
• ❄️ Control de Climatización  
• 🧺 Activar Lavadoras/Secadoras
• 🚨 Apagado de Emergencia
• 👥 Simular Clientes
```

### **Vía API REST**
```bash
# Encender todas las luces
curl -X POST http://localhost:5000/api/control/equipment/type/iluminacion \
  -H "Content-Type: application/json" \
  -d '{"action": "turn_on"}'

# Apagado de emergencia
curl -X POST http://localhost:5000/api/control/emergency

# Estado de equipos
curl http://localhost:5000/api/equipment
```

---

## 🤖 Automatización Activa

### **🌙 Rutina Nocturna (20:00)**
- Apaga equipos no críticos
- Mantiene solo luces de emergencia
- Modo ECO en climatización
- Consumo baja de ~12kW a ~400W

### **🌅 Rutina Matutina (07:00)**
- Enciende sistemas principales
- Activa iluminación inteligente
- Prepara climatización
- Bomba y calentador en línea

### **🔋 Gestión Energética**
- Evita picos > 15kW
- Prioriza equipos críticos
- Apagado inteligente por inactividad
- Optimización automática de carga

---

## 📊 Datos en Tiempo Real

### **Consumo Energético**
- Actualización cada **3 segundos**
- **27 equipos** monitoreados
- **5 circuitos** independientes
- Cálculo automático de **costos**

### **Estados de Equipos**
- **Encendido/Apagado/Trabajando**
- **Ciclos activos** con tiempo restante
- **Prioridad** y **controlabilidad**
- **Ubicación** y consumo actual

### **Sensores Ambientales**
- **Temperatura**: 18-32°C típico
- **Humedad**: 30-90% según equipos activos
- **Ocupación**: 0-8 personas máximo
- **Luminosidad**: 0-500 lux

---

## 🛠️ Troubleshooting

### **Error: Módulo no encontrado**
```bash
pip install flask flask-cors
```

### **Error: Puerto 5000 ocupado**
```bash
# Cambiar puerto en api_server.py línea final:
app.run(host='localhost', port=5001)
```

### **WebApp no conecta**
- Verificar que Python esté ejecutándose
- Abrir http://localhost:5000 para verificar API
- Revisar consola del navegador por errores CORS

### **Datos no se actualizan**
- Refrescar la página de la webapp
- Verificar conexión a internet (para CDN)
- Reiniciar simulador Python

---

## 📈 Casos de Uso

### **Demo para Inversionistas**
1. Mostrar **consumo real** de 12kW durante el día
2. **Apagado inteligente** automático a las 20:00
3. **Control remoto** desde la webapp
4. **Alertas inmediatas** por equipos olvidados

### **Training para Usuarios**
1. **Simular clientes** entrando y saliendo
2. Ver **activación automática** de equipos
3. **Controlar individualmente** lavadoras/secadoras
4. **Monitorear sensores** IoT en tiempo real

### **Testing de Funcionalidades**
1. **Apagado de emergencia** completo
2. **Reconexión automática** tras desconexión
3. **Persistencia** de configuraciones
4. **Exportación** de datos históricos

---

## 🎯 Próximos Pasos

### **Integración Hardware Real**
- Raspberry Pi como gateway IoT
- Sensores físicos (DHT22, PIR, etc.)
- Relés para control real de equipos
- Medidores de consumo reales

### **Escalabilidad**
- Múltiples locales simultáneos
- Base de datos persistente
- Dashboard centralizado
- API pública para terceros

### **IA Avanzada**
- Predicción de demanda energética
- Mantenimiento predictivo
- Optimización automática de horarios
- Detección de patrones anómalos

---

## 📞 Soporte

### **Archivos del Sistema**
```
📁 python-simulator/
├── 🐍 laundry_simulator.py    # Lógica principal (42KB)
├── 🌐 api_server.py           # REST API (22KB)  
├── 🚀 start_simulator.py      # Inicio rápido (8KB)
├── 📋 requirements.txt        # Dependencias
└── 📚 README.md              # Esta documentación
```

### **Logs y Debug**
- Consola de Python muestra eventos en tiempo real
- Logs detallados de cada acción automática
- API responses en formato JSON limpio
- WebApp console para debug de conexión

---

## ✅ Verificación Final

**El simulador está funcionando correctamente si:**
- ✅ Python no muestra errores
- ✅ http://localhost:5000 responde
- ✅ WebApp muestra "Control de Lavandería IoT"
- ✅ Equipos cambian de estado al controlarlos
- ✅ Consumo se actualiza cada 3 segundos

**🎉 ¡Sistema completamente operacional!**

---

*Simulador Python IoT - Guardián de Cierre v1.0* 🐍⚡🏭
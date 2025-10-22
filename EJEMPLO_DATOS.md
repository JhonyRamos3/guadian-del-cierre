# 📊 Ejemplo de Datos Almacenados - Guardián de Cierre

Este archivo muestra la estructura de datos que se almacena en el navegador del usuario cuando se registra en el sistema.

## 👤 Datos del Usuario (localStorage: 'guardian_user_data')

```json
{
  "firstName": "Juan Carlos",
  "lastName": "Pérez García",
  "phone": "987654321",
  "email": "juan.perez@email.com",
  "registeredAt": "2024-12-23T15:30:45.123Z",
  "lastLogin": "2024-12-23T15:30:45.123Z",
  "isDemo": false
}
```

### Campos del Usuario
- **firstName**: Nombres del propietario del negocio
- **lastName**: Apellidos del propietario
- **phone**: Teléfono móvil (formato peruano: 9XXXXXXXX)
- **email**: Correo electrónico (opcional)
- **registeredAt**: Fecha y hora de registro inicial
- **lastLogin**: Última vez que accedió al sistema
- **isDemo**: Indica si es una cuenta demo (true/false)

---

## 🏪 Datos de la Empresa (localStorage: 'guardian_business_data')

```json
{
  "name": "Farmacia San José",
  "ruc": "20123456789",
  "type": "farmacia",
  "area": 65,
  "monthlyBill": 185.50,
  "address": {
    "street": "Jr. Los Olivos 123",
    "district": "San Isidro",
    "province": "Lima",
    "region": "Lima"
  },
  "schedule": {
    "opening": "08:00",
    "closing": "22:00",
    "weekendsOpen": true
  },
  "businessProfile": {
    "name": "Farmacia",
    "avgConsumption": 400,
    "peakHours": "08:00-22:00",
    "equipment": [
      "lights",
      "refrigerator", 
      "computer",
      "printer",
      "securitySystem",
      "airConditioner"
    ]
  },
  "registeredAt": "2024-12-23T15:30:45.123Z",
  "isDemo": false
}
```

### Campos de la Empresa

#### Información Básica
- **name**: Nombre comercial del negocio
- **ruc**: RUC de la empresa (opcional, 11 dígitos)
- **type**: Tipo de negocio (clave del perfil predefinido)
- **area**: Área aproximada en metros cuadrados
- **monthlyBill**: Factura eléctrica mensual promedio en soles

#### Dirección Completa
- **address.street**: Calle y número
- **address.district**: Distrito donde se ubica
- **address.province**: Provincia (generalmente Lima)
- **address.region**: Región del Perú

#### Horarios de Operación
- **schedule.opening**: Hora de apertura (formato 24h)
- **schedule.closing**: Hora de cierre (formato 24h)
- **schedule.weekendsOpen**: Si abre fines de semana (boolean)

#### Perfil de Negocio (Auto-asignado)
- **businessProfile.name**: Nombre descriptivo del tipo
- **businessProfile.avgConsumption**: Consumo promedio en watts
- **businessProfile.peakHours**: Horario de mayor actividad
- **businessProfile.equipment**: Lista de equipos típicos

---

## ⚙️ Configuración del Sistema (localStorage: 'guardianConfig')

```json
{
  "threshold": 60,
  "closingTime": 22,
  "savedAt": "2024-12-23T15:35:12.456Z"
}
```

### Configuración Personalizada
- **threshold**: Umbral de consumo en watts para alertas (calculado automáticamente)
- **closingTime**: Hora de cierre para activar modo nocturno
- **savedAt**: Última vez que se guardó la configuración

---

## 📈 Tipos de Negocio Predefinidos

### 1. 🏪 Tienda de Abarrotes
```json
{
  "name": "Tienda de Abarrotes",
  "avgConsumption": 300,
  "peakHours": "10:00-19:00",
  "equipment": ["lights", "refrigerator", "cashRegister", "securitySystem"]
}
```

### 2. 💊 Farmacia
```json
{
  "name": "Farmacia", 
  "avgConsumption": 400,
  "peakHours": "08:00-22:00",
  "equipment": ["lights", "refrigerator", "computer", "printer", "securitySystem", "airConditioner"]
}
```

### 3. 🍞 Panadería
```json
{
  "name": "Panadería",
  "avgConsumption": 800,
  "peakHours": "06:00-20:00", 
  "equipment": ["lights", "refrigerator", "cashRegister", "securitySystem"]
}
```

### 4. 🍽️ Restaurante
```json
{
  "name": "Restaurante",
  "avgConsumption": 1200,
  "peakHours": "11:00-23:00",
  "equipment": ["lights", "refrigerator", "microwave", "coffeeMachine", "cashRegister", "securitySystem"]
}
```

### 5. 🏢 Oficina
```json
{
  "name": "Oficina",
  "avgConsumption": 600,
  "peakHours": "09:00-18:00",
  "equipment": ["lights", "computer", "printer", "coffeeMachine", "airConditioner", "securitySystem"]
}
```

### 6. ✂️ Salón de Belleza
```json
{
  "name": "Salón de Belleza",
  "avgConsumption": 500,
  "peakHours": "09:00-19:00",
  "equipment": ["lights", "computer", "airConditioner", "securitySystem"]
}
```

### 7. 🔧 Taller
```json
{
  "name": "Taller",
  "avgConsumption": 900,
  "peakHours": "08:00-18:00",
  "equipment": ["lights", "computer", "securitySystem"]
}
```

### 8. 📋 Otro
```json
{
  "name": "Otro tipo de negocio",
  "avgConsumption": 400,
  "peakHours": "09:00-18:00",
  "equipment": ["lights", "securitySystem"]
}
```

---

## 🔒 Seguridad y Privacidad

### ✅ Datos Seguros
- **Almacenamiento Local**: Los datos nunca salen del navegador del usuario
- **Sin Transferencias**: No se envía información a servidores externos
- **Control Total**: El usuario puede eliminar sus datos en cualquier momento
- **Transparencia**: Estructura de datos completamente documentada

### 🛡️ Protección de Datos
- **Validaciones**: Todos los campos son validados antes de guardar
- **Formato Estándar**: Uso de formatos ISO para fechas y timestamps
- **Backup Manual**: El usuario puede exportar sus datos cuando desee
- **Limpieza Automática**: Opción para resetear datos durante testing

### 📋 Cumplimiento
- **RGPD Compatible**: Respeta principios de protección de datos
- **Consentimiento Explícito**: Usuario debe aceptar términos antes de guardar
- **Minimización**: Solo se recopilan datos necesarios para el funcionamiento
- **Transparencia**: Usuario puede ver exactamente qué se almacena

---

## 🔧 Funciones de Gestión de Datos

### Acceso Programático
```javascript
// Obtener datos del usuario
const userData = window.registration.getUserData();

// Actualizar información
window.registration.updateUserData(newUserData, newBusinessData);

// Limpiar registro (para testing)
window.registration.clearRegistration();

// Verificar si está registrado
const isRegistered = window.registration.checkRegistration();
```

### Exportación de Datos
```javascript
// Exportar todos los datos del sistema
const allData = window.exportSystemData();

// Contenido del export incluye:
// - Datos del usuario y empresa
// - Historial de consumo
// - Configuraciones del sistema
// - Anomalías detectadas
// - Estadísticas de rendimiento
```

---

*Los datos mostrados son ejemplos ficticios para demostración. Los datos reales del usuario siempre permanecen privados y seguros en su navegador.*
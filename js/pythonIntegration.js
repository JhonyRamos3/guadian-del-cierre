/**
 * Integración con Simulador Python de Lavandería
 * Permite conexión bidireccional entre la webapp y el simulador Python
 */

class PythonLaundryIntegration {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api';
        this.isConnected = false;
        this.reconnectInterval = null;
        this.dataUpdateInterval = null;
        this.equipmentData = {};
        this.sensorsData = {};
        this.connectionRetries = 0;
        this.maxRetries = 5;
        
        // Estado de la conexión
        this.connectionStatus = {
            connected: false,
            lastUpdate: null,
            error: null,
            retryCount: 0
        };
        
        console.log('🐍 Integración Python inicializada');
    }

    /**
     * Inicializa la conexión con el simulador Python
     */
    async initialize() {
        try {
            // Verificar si el servidor Python está disponible
            await this.checkConnection();
            
            if (this.isConnected) {
                console.log('🔗 Conexión con simulador Python establecida');
                
                // Iniciar actualizaciones periódicas
                this.startDataUpdates();
                
                // Mostrar panel de control
                this.createControlPanel();
                
                // Cargar datos iniciales
                await this.loadInitialData();
                
                return true;
            } else {
                console.warn('⚠️ Simulador Python no disponible, usando modo local');
                this.showConnectionStatus(false);
                return false;
            }
            
        } catch (error) {
            console.error('❌ Error inicializando integración Python:', error);
            this.showConnectionStatus(false, error.message);
            return false;
        }
    }

    /**
     * Verifica la conexión con el API Python
     */
    async checkConnection() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/status`, {
                method: 'GET',
                timeout: 5000
            });
            
            if (response.ok) {
                const data = await response.json();
                this.isConnected = data.success;
                this.connectionStatus.connected = true;
                this.connectionStatus.lastUpdate = new Date();
                this.connectionStatus.error = null;
                this.connectionRetries = 0;
                
                return true;
            } else {
                throw new Error(`HTTP ${response.status}`);
            }
            
        } catch (error) {
            this.isConnected = false;
            this.connectionStatus.connected = false;
            this.connectionStatus.error = error.message;
            this.connectionRetries++;
            
            console.warn('⚠️ No se pudo conectar al simulador Python:', error.message);
            return false;
        }
    }

    /**
     * Inicia actualizaciones periódicas de datos
     */
    startDataUpdates() {
        // Actualizar cada 3 segundos
        this.dataUpdateInterval = setInterval(async () => {
            try {
                await this.updateRealtimeData();
            } catch (error) {
                console.error('Error actualizando datos:', error);
                
                // Intentar reconectar si hay errores consecutivos
                if (this.connectionRetries >= 3) {
                    this.attemptReconnection();
                }
            }
        }, 3000);
    }

    /**
     * Actualiza datos en tiempo real desde el simulador
     */
    async updateRealtimeData() {
        if (!this.isConnected) return;
        
        try {
            // Obtener consumo en tiempo real
            const consumptionResponse = await fetch(`${this.apiBaseUrl}/consumption/realtime`);
            if (consumptionResponse.ok) {
                const consumptionData = await consumptionResponse.json();
                
                if (consumptionData.success) {
                    // Enviar datos al sistema Guardián de Cierre
                    this.sendToGuardianSystem(consumptionData.data);
                }
            }
            
            // Actualizar estado de equipos
            await this.updateEquipmentStatus();
            
            // Actualizar datos de sensores
            await this.updateSensorsData();
            
            this.connectionStatus.lastUpdate = new Date();
            
        } catch (error) {
            console.error('Error actualizando datos en tiempo real:', error);
            this.connectionRetries++;
            
            if (this.connectionRetries >= this.maxRetries) {
                this.isConnected = false;
                this.showConnectionStatus(false, 'Conexión perdida');
            }
        }
    }

    /**
     * Envía datos al sistema Guardián de Cierre existente
     */
    sendToGuardianSystem(data) {
        // Crear evento compatible con el sistema existente
        const consumptionEvent = new CustomEvent('consumptionUpdate', {
            detail: {
                consumption: data.consumption,
                timestamp: new Date(data.timestamp),
                storeOpen: data.storeOpen,
                cost: data.cost,
                source: 'python_simulator'
            }
        });
        
        document.dispatchEvent(consumptionEvent);
        
        // Actualizar también el simulador local si existe
        if (window.energySimulator) {
            window.energySimulator.currentConsumption = data.consumption;
            window.energySimulator.isStoreOpen = data.storeOpen;
        }
    }

    /**
     * Actualiza estado de equipos desde el simulador
     */
    async updateEquipmentStatus() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/equipment`);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.equipmentData = data.data;
                    this.updateEquipmentDisplay();
                }
            }
        } catch (error) {
            console.error('Error actualizando equipos:', error);
        }
    }

    /**
     * Actualiza datos de sensores
     */
    async updateSensorsData() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/sensors`);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.sensorsData = data.data;
                    this.updateSensorsDisplay();
                }
            }
        } catch (error) {
            console.error('Error actualizando sensores:', error);
        }
    }

    /**
     * Crea el panel de control para el simulador Python
     */
    createControlPanel() {
        // Verificar si ya existe el panel
        if (document.getElementById('python-control-panel')) return;
        
        const controlPanelHtml = `
            <div id="python-control-panel" class="bg-white rounded-lg shadow-md p-6 mb-8">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-semibold text-gray-800 flex items-center">
                        <i class="fas fa-microchip text-purple-600 mr-2"></i>
                        Control de Lavandería IoT
                        <span id="connection-indicator" class="ml-3 px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                            <i class="fas fa-circle text-green-500 mr-1"></i>Conectado
                        </span>
                    </h3>
                    <button id="refresh-python-data" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                        <i class="fas fa-sync-alt mr-1"></i>Actualizar
                    </button>
                </div>
                
                <!-- Controles por Tipo de Equipo -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div class="control-group">
                        <h4 class="font-medium text-gray-700 mb-2 flex items-center">
                            <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>Iluminación
                        </h4>
                        <div class="space-y-2">
                            <button onclick="pythonIntegration.controlEquipmentType('iluminacion', 'turn_on')" 
                                    class="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded text-sm">
                                Encender Todo
                            </button>
                            <button onclick="pythonIntegration.controlEquipmentType('iluminacion', 'turn_off')" 
                                    class="w-full bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm">
                                Apagar Todo
                            </button>
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <h4 class="font-medium text-gray-700 mb-2 flex items-center">
                            <i class="fas fa-wind text-blue-500 mr-2"></i>Climatización
                        </h4>
                        <div class="space-y-2">
                            <button onclick="pythonIntegration.controlEquipmentType('climatizacion', 'turn_on')" 
                                    class="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                                Encender AC
                            </button>
                            <button onclick="pythonIntegration.controlEquipmentType('climatizacion', 'turn_off')" 
                                    class="w-full bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm">
                                Apagar AC
                            </button>
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <h4 class="font-medium text-gray-700 mb-2 flex items-center">
                            <i class="fas fa-tshirt text-purple-500 mr-2"></i>Lavandería
                        </h4>
                        <div class="space-y-2">
                            <button onclick="pythonIntegration.controlEquipmentType('lavadora', 'turn_on')" 
                                    class="w-full bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm">
                                Activar Lavadoras
                            </button>
                            <button onclick="pythonIntegration.controlEquipmentType('secadora', 'turn_on')" 
                                    class="w-full bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded text-sm">
                                Activar Secadoras
                            </button>
                        </div>
                    </div>
                    
                    <div class="control-group">
                        <h4 class="font-medium text-gray-700 mb-2 flex items-center">
                            <i class="fas fa-exclamation-triangle text-red-500 mr-2"></i>Emergencia
                        </h4>
                        <div class="space-y-2">
                            <button onclick="pythonIntegration.emergencyShutdown()" 
                                    class="w-full bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
                                <i class="fas fa-power-off mr-1"></i>Apagado Emergencia
                            </button>
                            <button onclick="pythonIntegration.simulateCustomer('enter')" 
                                    class="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">
                                <i class="fas fa-user-plus mr-1"></i>Simular Cliente
                            </button>
                        </div>
                    </div>
                </div>
                
                <!-- Estado de Equipos Clave -->
                <div id="equipment-status-grid" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    <!-- Se llena dinámicamente -->
                </div>
                
                <!-- Sensores IoT -->
                <div class="mt-6">
                    <h4 class="font-medium text-gray-700 mb-3 flex items-center">
                        <i class="fas fa-thermometer-half text-red-500 mr-2"></i>Sensores IoT en Tiempo Real
                    </h4>
                    <div id="sensors-display" class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        <!-- Se llena dinámicamente -->
                    </div>
                </div>
            </div>
        `;
        
        // Insertar después del contenedor de alertas
        const alertsContainer = document.getElementById('alerts-container');
        if (alertsContainer) {
            alertsContainer.insertAdjacentHTML('afterend', controlPanelHtml);
        }
        
        // Configurar eventos
        const refreshButton = document.getElementById('refresh-python-data');
        if (refreshButton) {
            refreshButton.addEventListener('click', () => {
                this.updateRealtimeData();
            });
        }
    }

    /**
     * Actualiza la visualización del estado de equipos
     */
    updateEquipmentDisplay() {
        const grid = document.getElementById('equipment-status-grid');
        if (!grid || !this.equipmentData.length) return;
        
        // Mostrar solo equipos clave
        const keyEquipment = this.equipmentData.filter(eq => 
            ['lavadora', 'secadora', 'iluminacion', 'climatizacion', 'bomba', 'calentador'].includes(eq.type)
        );
        
        grid.innerHTML = keyEquipment.map(equipment => {
            const statusColor = this.getStatusColor(equipment.status);
            const icon = this.getEquipmentIcon(equipment.type);
            
            return `
                <div class="equipment-card bg-gray-50 rounded-lg p-3 text-center cursor-pointer hover:bg-gray-100 transition-colors"
                     onclick="pythonIntegration.showEquipmentDetail('${equipment.id}')">
                    <div class="text-2xl mb-1">${icon}</div>
                    <div class="text-xs font-medium text-gray-700 truncate">${equipment.name.split(' ')[0]}</div>
                    <div class="text-xs ${statusColor} font-semibold">${equipment.status_text}</div>
                    ${equipment.current_cycle_remaining > 0 ? 
                        `<div class="text-xs text-blue-600">${Math.round(equipment.current_cycle_remaining)}min</div>` : ''
                    }
                </div>
            `;
        }).join('');
    }

    /**
     * Actualiza la visualización de sensores
     */
    updateSensorsDisplay() {
        const display = document.getElementById('sensors-display');
        if (!display || !this.sensorsData.length) return;
        
        // Mostrar sensores clave
        const keySensors = this.sensorsData.filter(sensor => 
            ['temperatura', 'humedad', 'potencia', 'ocupacion'].includes(sensor.type)
        );
        
        display.innerHTML = keySensors.slice(0, 12).map(sensor => {
            const icon = this.getSensorIcon(sensor.type);
            const value = sensor.type === 'potencia' ? `${Math.round(sensor.value)}W` :
                         sensor.type === 'ocupacion' ? `${Math.round(sensor.value)} pers` :
                         `${sensor.value.toFixed(1)}${sensor.unit}`;
            
            return `
                <div class="sensor-card bg-gray-50 rounded-lg p-3 text-center">
                    <div class="text-lg mb-1">${icon}</div>
                    <div class="text-xs text-gray-600 truncate">${sensor.name.split(' ').slice(-1)[0]}</div>
                    <div class="text-sm font-semibold text-gray-800">${value}</div>
                </div>
            `;
        }).join('');
    }

    /**
     * Muestra detalles de un equipo específico
     */
    async showEquipmentDetail(equipmentId) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/equipment/${equipmentId}`);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.displayEquipmentModal(data.data);
                }
            }
        } catch (error) {
            console.error('Error obteniendo detalle de equipo:', error);
        }
    }

    /**
     * Muestra modal con detalles del equipo
     */
    displayEquipmentModal(equipment) {
        const modalHtml = `
            <div id="equipment-detail-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
                    <div class="bg-purple-600 text-white p-4 rounded-t-lg">
                        <h3 class="text-lg font-bold flex items-center">
                            ${this.getEquipmentIcon(equipment.type)} 
                            <span class="ml-2">${equipment.name}</span>
                        </h3>
                    </div>
                    
                    <div class="p-6 space-y-4">
                        <div class="grid grid-cols-2 gap-4 text-sm">
                            <div><strong>Estado:</strong> <span class="${this.getStatusColor(equipment.status)}">${equipment.status}</span></div>
                            <div><strong>Tipo:</strong> ${equipment.type}</div>
                            <div><strong>Ubicación:</strong> ${equipment.location}</div>
                            <div><strong>Consumo:</strong> ${equipment.power_consumption}W</div>
                            <div><strong>Prioridad:</strong> ${equipment.priority}</div>
                            <div><strong>Controlable:</strong> ${equipment.can_be_controlled ? 'Sí' : 'No'}</div>
                        </div>
                        
                        ${equipment.current_cycle_remaining > 0 ? `
                            <div class="bg-blue-50 p-3 rounded-lg">
                                <strong>Ciclo en progreso:</strong> ${Math.round(equipment.current_cycle_remaining)} minutos restantes
                            </div>
                        ` : ''}
                        
                        ${equipment.can_be_controlled ? `
                            <div class="flex space-x-2">
                                <button onclick="pythonIntegration.controlSingleEquipment('${equipment.id}', 'turn_on')"
                                        class="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded">
                                    Encender
                                </button>
                                <button onclick="pythonIntegration.controlSingleEquipment('${equipment.id}', 'turn_off')"
                                        class="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded">
                                    Apagar
                                </button>
                                <button onclick="pythonIntegration.controlSingleEquipment('${equipment.id}', 'standby')"
                                        class="flex-1 bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-2 rounded">
                                    Standby
                                </button>
                            </div>
                        ` : ''}
                        
                        <button onclick="document.getElementById('equipment-detail-modal').remove()"
                                class="w-full bg-gray-500 hover:bg-gray-600 text-white px-3 py-2 rounded">
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    /**
     * Controla un equipo individual
     */
    async controlSingleEquipment(equipmentId, action) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/control/equipment/${equipmentId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.showControlResult(`${data.message}`, 'success');
                    // Actualizar datos inmediatamente
                    await this.updateEquipmentStatus();
                    
                    // Cerrar modal si está abierto
                    const modal = document.getElementById('equipment-detail-modal');
                    if (modal) modal.remove();
                } else {
                    this.showControlResult(`Error: ${data.message}`, 'error');
                }
            }
        } catch (error) {
            this.showControlResult(`Error de conexión: ${error.message}`, 'error');
        }
    }

    /**
     * Controla equipos por tipo
     */
    async controlEquipmentType(equipmentType, action) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/control/equipment/type/${equipmentType}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.showControlResult(`${data.message}`, 'success');
                    // Actualizar datos inmediatamente
                    await this.updateEquipmentStatus();
                } else {
                    this.showControlResult(`Error: ${data.message}`, 'error');
                }
            }
        } catch (error) {
            this.showControlResult(`Error de conexión: ${error.message}`, 'error');
        }
    }

    /**
     * Ejecuta apagado de emergencia
     */
    async emergencyShutdown() {
        if (!confirm('¿Está seguro de ejecutar el APAGADO DE EMERGENCIA? Esto apagará todos los equipos no críticos.')) {
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/control/emergency`, {
                method: 'POST'
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.showControlResult(`🚨 ${data.message}`, 'warning');
                    // Actualizar datos inmediatamente
                    await this.updateEquipmentStatus();
                } else {
                    this.showControlResult(`Error: ${data.message}`, 'error');
                }
            }
        } catch (error) {
            this.showControlResult(`Error de conexión: ${error.message}`, 'error');
        }
    }

    /**
     * Simula entrada/salida de clientes
     */
    async simulateCustomer(action) {
        try {
            const response = await fetch(`${this.apiBaseUrl}/simulate/customer`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.showControlResult(`👥 ${data.message}`, 'info');
                } else {
                    this.showControlResult(`Error: ${data.message}`, 'error');
                }
            }
        } catch (error) {
            this.showControlResult(`Error de conexión: ${error.message}`, 'error');
        }
    }

    /**
     * Carga datos iniciales del simulador
     */
    async loadInitialData() {
        try {
            await Promise.all([
                this.updateEquipmentStatus(),
                this.updateSensorsData()
            ]);
            
            console.log('📊 Datos iniciales cargados desde simulador Python');
        } catch (error) {
            console.error('Error cargando datos iniciales:', error);
        }
    }

    /**
     * Muestra el estado de la conexión
     */
    showConnectionStatus(connected, errorMessage = null) {
        const indicator = document.getElementById('connection-indicator');
        if (indicator) {
            if (connected) {
                indicator.className = 'ml-3 px-2 py-1 text-xs rounded-full bg-green-100 text-green-800';
                indicator.innerHTML = '<i class="fas fa-circle text-green-500 mr-1"></i>Conectado';
            } else {
                indicator.className = 'ml-3 px-2 py-1 text-xs rounded-full bg-red-100 text-red-800';
                indicator.innerHTML = '<i class="fas fa-circle text-red-500 mr-1"></i>Desconectado';
            }
        }
        
        if (!connected && window.dashboard) {
            const message = errorMessage ? 
                `Simulador Python desconectado: ${errorMessage}. Usando simulación local.` :
                'Simulador Python no disponible. Usando simulación local.';
            window.dashboard.showWarningAlert('Conexión Python', message);
        }
    }

    /**
     * Muestra resultado de operaciones de control
     */
    showControlResult(message, type) {
        if (window.dashboard) {
            switch (type) {
                case 'success':
                    window.dashboard.showSuccessAlert('Control Remoto', message);
                    break;
                case 'error':
                    window.dashboard.showWarningAlert('Error Control', message);
                    break;
                case 'warning':
                    window.dashboard.showWarningAlert('Control Sistema', message);
                    break;
                case 'info':
                    window.dashboard.showInfoAlert('Simulación', message);
                    break;
            }
        }
    }

    /**
     * Intenta reconectar con el simulador
     */
    async attemptReconnection() {
        if (this.connectionRetries < this.maxRetries) {
            console.log(`🔄 Intentando reconectar (${this.connectionRetries}/${this.maxRetries})...`);
            
            const reconnected = await this.checkConnection();
            if (reconnected) {
                console.log('✅ Reconexión exitosa');
                this.showConnectionStatus(true);
                await this.loadInitialData();
            } else {
                setTimeout(() => this.attemptReconnection(), 5000); // Reintentar en 5 segundos
            }
        } else {
            console.log('❌ Máximo de reintentos alcanzado, cambiando a modo local');
            this.showConnectionStatus(false, 'Conexión perdida');
        }
    }

    /**
     * Detiene todas las actualizaciones
     */
    cleanup() {
        if (this.dataUpdateInterval) {
            clearInterval(this.dataUpdateInterval);
        }
        if (this.reconnectInterval) {
            clearInterval(this.reconnectInterval);
        }
        this.isConnected = false;
    }

    // Funciones de utilidad

    getStatusColor(status) {
        const colors = {
            'encendido': 'text-green-600',
            'apagado': 'text-gray-500',
            'trabajando': 'text-blue-600',
            'standby': 'text-yellow-600',
            'error': 'text-red-600',
            'mantenimiento': 'text-orange-600'
        };
        return colors[status] || 'text-gray-600';
    }

    getEquipmentIcon(type) {
        const icons = {
            'lavadora': '🧺',
            'secadora': '🌪️',
            'iluminacion': '💡',
            'climatizacion': '❄️',
            'ventilacion': '🌊',
            'bomba': '🔧',
            'calentador': '🔥',
            'informatico': '💻',
            'seguridad': '🔒',
            'dispensador': '🧴',
            'pago': '💳',
            'compresor': '⚡'
        };
        return icons[type] || '⚙️';
    }

    getSensorIcon(type) {
        const icons = {
            'temperatura': '🌡️',
            'humedad': '💧',
            'luminosidad': '☀️',
            'movimiento': '🚶',
            'potencia': '⚡',
            'ocupacion': '👥',
            'flujo_agua': '🚰',
            'presion_agua': '📊',
            'vibracion': '📳'
        };
        return icons[type] || '📡';
    }
}

// Exportar para uso global
window.PythonLaundryIntegration = PythonLaundryIntegration;
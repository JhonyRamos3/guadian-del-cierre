/**
 * Archivo principal de Guardián de Cierre
 * Coordina todos los módulos del sistema
 */

class GuardianDeCierre {
    constructor() {
        this.simulator = null;
        this.detector = null;
        this.dashboard = null;
        this.registration = null;
        this.pythonIntegration = null;
        this.isInitialized = false;
        this.isUsingPythonSimulator = false;
        
        console.log('🛡️ Iniciando Guardián de Cierre...');
    }

    /**
     * Inicializa todo el sistema
     */
    async initialize() {
        try {
            // Verificar que todas las dependencias estén cargadas
            if (typeof EnergySimulator === 'undefined' || 
                typeof EnergyAnomalyDetector === 'undefined' || 
                typeof EnergyDashboard === 'undefined' ||
                typeof UserRegistrationSystem === 'undefined' ||
                typeof PythonLaundryIntegration === 'undefined') {
                throw new Error('No se pudieron cargar todas las dependencias del sistema');
            }

            // Inicializar sistema de registro primero
            this.initializeRegistration();
            
            // Verificar si el usuario está registrado
            const isRegistered = this.registration.checkRegistration();
            
            if (!isRegistered) {
                // Mostrar modal de registro
                this.registration.showRegistrationModal();
                
                // Esperar hasta que el usuario complete el registro
                await this.waitForRegistration();
            }

            // Intentar inicializar integración con Python
            await this.initializePythonIntegration();

            // Inicializar componentes en orden
            this.initializeSimulator();
            this.initializeDetector();
            this.initializeDashboard();
            
            // Conectar los módulos
            this.connectModules();
            
            // Iniciar el sistema
            this.startSystem();
            
            this.isInitialized = true;
            
            console.log('✅ Guardián de Cierre inicializado correctamente');
            
            // Mostrar mensaje de bienvenida personalizado
            this.showPersonalizedWelcome();
            
        } catch (error) {
            console.error('❌ Error inicializando Guardián de Cierre:', error);
            this.showErrorMessage(error.message);
        }
    }

    /**
     * Inicializa el simulador de energía
     */
    initializeSimulator() {
        this.simulator = new EnergySimulator();
        window.energySimulator = this.simulator; // Referencia global
        
        console.log('🔋 Simulador de energía inicializado');
    }

    /**
     * Inicializa el detector de anomalías
     */
    initializeDetector() {
        this.detector = new EnergyAnomalyDetector();
        window.anomalyDetector = this.detector; // Referencia global
        
        console.log('🧠 Detector de anomalías con IA inicializado');
    }

    /**
     * Inicializa el sistema de registro
     */
    initializeRegistration() {
        this.registration = new UserRegistrationSystem();
        window.registration = this.registration; // Referencia global
        
        console.log('👤 Sistema de registro inicializado');
    }

    /**
     * Inicializa la integración con el simulador Python
     */
    async initializePythonIntegration() {
        try {
            this.pythonIntegration = new PythonLaundryIntegration();
            window.pythonIntegration = this.pythonIntegration; // Referencia global
            
            // Intentar conectar con el simulador Python
            const connected = await this.pythonIntegration.initialize();
            
            if (connected) {
                this.isUsingPythonSimulator = true;
                console.log('🐍 Integración Python activada - Usando simulador de lavandería real');
            } else {
                console.log('🔄 Python no disponible - Usando simulador local');
            }
            
        } catch (error) {
            console.warn('⚠️ Error inicializando integración Python:', error);
            console.log('🔄 Continuando con simulador local');
        }
    }

    /**
     * Inicializa el dashboard
     */
    initializeDashboard() {
        this.dashboard = new EnergyDashboard();
        window.dashboard = this.dashboard; // Referencia global
        
        console.log('📊 Dashboard inicializado');
    }

    /**
     * Conecta los módulos entre sí
     */
    connectModules() {
        // Conectar simulador con detector de anomalías
        document.addEventListener('consumptionUpdate', (event) => {
            if (this.detector) {
                this.detector.detectAnomaly(event.detail);
            }
        });

        // Configurar detección automática de horarios
        this.setupAutomaticDetection();
        
        console.log('🔗 Módulos conectados correctamente');
    }

    /**
     * Inicia el sistema completo
     */
    startSystem() {
        // Inicializar dashboard
        this.dashboard.initialize();
        
        // Iniciar simulador
        this.simulator.startSimulation();
        
        // Configurar estado inicial basado en la hora actual
        this.setInitialState();
        
        console.log('🚀 Sistema iniciado y funcionando');
    }

    /**
     * Configura el estado inicial del sistema
     */
    setInitialState() {
        const currentHour = new Date().getHours();
        
        // Determinar si el local debería estar abierto o cerrado
        if (currentHour >= 9 && currentHour < 20) {
            // Horario comercial - abrir local
            setTimeout(() => {
                this.simulator.openStore();
            }, 1000);
        } else {
            // Fuera de horario - local cerrado
            setTimeout(() => {
                this.simulator.closeStore();
            }, 1000);
        }
    }

    /**
     * Configura la detección automática según horarios
     */
    setupAutomaticDetection() {
        // Verificar cada minuto si hay cambios de horario importantes
        setInterval(() => {
            this.checkScheduledEvents();
        }, 60000); // Cada minuto

        // Verificar cada 30 segundos el consumo para detección rápida
        setInterval(() => {
            this.quickAnomalyCheck();
        }, 30000); // Cada 30 segundos
    }

    /**
     * Verifica eventos programados (apertura/cierre automático)
     */
    checkScheduledEvents() {
        const now = new Date();
        const hour = now.getHours();
        const minute = now.getMinutes();
        
        // Apertura automática a las 9:00 AM
        if (hour === 9 && minute === 0 && !this.simulator.isStoreOpen) {
            this.simulator.openStore();
            this.dashboard.showInfoAlert(
                'Apertura Automática', 
                'El local ha sido abierto automáticamente según el horario programado'
            );
        }
        
        // Cierre automático a las 8:00 PM
        if (hour === 20 && minute === 0 && this.simulator.isStoreOpen) {
            this.simulator.closeStore();
            this.dashboard.showInfoAlert(
                'Cierre Automático', 
                'El local ha sido cerrado automáticamente. Monitoreando consumo nocturno...'
            );
        }
        
        // Recordatorio de cierre a las 7:45 PM
        if (hour === 19 && minute === 45 && this.simulator.isStoreOpen) {
            this.dashboard.showWarningAlert(
                'Recordatorio de Cierre', 
                'El local cerrará automáticamente en 15 minutos. Prepare los equipos para el ahorro energético.'
            );
        }
    }

    /**
     * Verificación rápida de anomalías críticas
     */
    quickAnomalyCheck() {
        if (!this.simulator || !this.detector) return;
        
        const consumption = this.simulator.currentConsumption;
        const isStoreOpen = this.simulator.isStoreOpen;
        const threshold = this.detector.threshold;
        
        // Verificación crítica: consumo muy alto en horario de cierre
        if (!isStoreOpen && consumption > threshold * 2) {
            this.dashboard.showAnomalyAlert({
                consumption,
                timestamp: new Date(),
                severity: 'high',
                recommendations: [
                    {
                        action: 'VERIFICACIÓN URGENTE',
                        description: 'Consumo crítico detectado - revisar inmediatamente todos los equipos',
                        estimatedSaving: `${consumption - threshold}W`
                    }
                ],
                costImpact: {
                    daily: (consumption / 1000) * 0.6847 * 24
                }
            });
        }
    }

    /**
     * Espera hasta que el usuario complete el registro
     */
    waitForRegistration() {
        return new Promise((resolve) => {
            const checkRegistration = () => {
                if (this.registration.isRegistered) {
                    resolve();
                } else {
                    setTimeout(checkRegistration, 500);
                }
            };
            checkRegistration();
        });
    }

    /**
     * Muestra mensaje de bienvenida personalizado
     */
    showPersonalizedWelcome() {
        if (!this.registration || !this.registration.isRegistered) {
            this.showWelcomeMessage();
            return;
        }

        const userData = this.registration.getUserData();
        const currentHour = new Date().getHours();
        let greeting;
        
        if (currentHour >= 6 && currentHour < 12) {
            greeting = 'Buenos días';
        } else if (currentHour >= 12 && currentHour < 18) {
            greeting = 'Buenas tardes';
        } else {
            greeting = 'Buenas noches';
        }
        
        const userName = userData.user.firstName;
        const businessName = userData.business.name;
        const businessType = userData.business.businessProfile.name;
        
        let simulatorInfo = '';
        if (this.isUsingPythonSimulator) {
            simulatorInfo = ' El sistema está conectado a una simulación avanzada de lavandería IoT con control remoto de equipos.';
        }
        
        const message = `${greeting} ${userName}! Guardián de Cierre está configurado para "${businessName}" (${businessType}). 
                        El sistema monitoreará su consumo energético y le ayudará a ahorrar hasta un 20% en su factura eléctrica mensual.${simulatorInfo}`;
        
        setTimeout(() => {
            this.dashboard.showInfoAlert('¡Bienvenido!', message);
        }, 2000);
    }

    /**
     * Muestra mensaje de bienvenida genérico (fallback)
     */
    showWelcomeMessage() {
        const currentHour = new Date().getHours();
        let greeting;
        
        if (currentHour >= 6 && currentHour < 12) {
            greeting = 'Buenos días';
        } else if (currentHour >= 12 && currentHour < 18) {
            greeting = 'Buenas tardes';
        } else {
            greeting = 'Buenas noches';
        }
        
        const message = `${greeting}! Guardián de Cierre está ahora monitoreando activamente el consumo energético de su local. 
                        El sistema utiliza inteligencia artificial para detectar anomalías y generar alertas automáticas, 
                        ayudándole a cumplir con la Ley N° 27345 de Promoción del Uso Eficiente de la Energía.`;
        
        setTimeout(() => {
            this.dashboard.showInfoAlert('¡Sistema Activo!', message);
        }, 2000);
    }

    /**
     * Muestra mensaje de error
     */
    showErrorMessage(message) {
        const errorContainer = document.getElementById('alerts-container');
        if (errorContainer) {
            errorContainer.innerHTML = `
                <div class="alert alert-danger p-4 rounded-lg shadow-md mb-4">
                    <div class="flex items-start">
                        <div class="flex-shrink-0">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl"></i>
                        </div>
                        <div class="ml-3 flex-1">
                            <h4 class="text-lg font-semibold text-red-800">Error del Sistema</h4>
                            <p class="mt-1 text-red-700">${message}</p>
                            <button onclick="location.reload()" 
                                    class="mt-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
                                <i class="fas fa-refresh mr-1"></i>Recargar Página
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    /**
     * Obtiene estadísticas del sistema
     */
    getSystemStats() {
        if (!this.isInitialized) {
            return { status: 'not_initialized' };
        }
        
        return {
            status: 'active',
            simulator: this.simulator.getStatus(),
            detector: this.detector.getStats(),
            uptime: Date.now() - this.startTime,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Exporta datos del sistema para análisis
     */
    exportData() {
        if (!this.isInitialized) {
            console.warn('Sistema no inicializado');
            return null;
        }
        
        const data = {
            exportDate: new Date().toISOString(),
            systemStats: this.getSystemStats(),
            consumptionHistory: this.simulator.getConsumptionHistory(24),
            recentAnomalies: this.detector.getRecentAnomalies(24),
            configuration: {
                threshold: this.detector.threshold,
                closingTime: this.detector.closingTime,
                openingTime: this.detector.openingTime
            }
        };
        
        // Crear y descargar archivo JSON
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `guardian-cierre-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('📊 Datos exportados correctamente');
        
        return data;
    }

    /**
     * Detiene el sistema
     */
    shutdown() {
        if (this.simulator) {
            this.simulator.stopSimulation();
        }
        
        console.log('⏹️ Sistema detenido');
    }
}

// Variables globales
let guardianSystem = null;

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌟 DOM cargado - Inicializando Guardián de Cierre...');
    
    // Crear instancia del sistema
    guardianSystem = new GuardianDeCierre();
    window.guardianSystem = guardianSystem; // Referencia global
    
    // Inicializar después de un breve delay para asegurar que todo esté cargado
    setTimeout(() => {
        guardianSystem.initialize();
    }, 500);
});

// Cleanup cuando se cierre la página
window.addEventListener('beforeunload', function() {
    if (guardianSystem) {
        guardianSystem.shutdown();
    }
});

// Funciones de utilidad globales
window.exportSystemData = () => {
    if (guardianSystem) {
        return guardianSystem.exportData();
    }
    console.warn('Sistema no disponible');
};

window.getSystemStats = () => {
    if (guardianSystem) {
        return guardianSystem.getSystemStats();
    }
    console.warn('Sistema no disponible');
};

// Manejo de errores global
window.addEventListener('error', function(event) {
    console.error('Error no manejado:', event.error);
    
    if (guardianSystem && guardianSystem.dashboard) {
        guardianSystem.dashboard.showWarningAlert(
            'Error del Sistema',
            'Se detectó un error. El sistema continúa funcionando pero revise la consola para detalles.'
        );
    }
});

console.log('📜 Script principal de Guardián de Cierre cargado correctamente');
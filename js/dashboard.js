/**
 * Dashboard de Visualización para Guardián de Cierre
 * Maneja gráficos, alertas y la interfaz de usuario
 */

class EnergyDashboard {
    constructor() {
        this.charts = {};
        this.alertsContainer = document.getElementById('alerts-container');
        this.currentAlerts = [];
        this.maxAlerts = 5;
        
        // Referencias a elementos del DOM
        this.elements = {
            storeStatus: document.getElementById('store-status'),
            storeIcon: document.getElementById('store-icon'),
            currentConsumption: document.getElementById('current-consumption'),
            monthlySavings: document.getElementById('monthly-savings'),
            thresholdInput: document.getElementById('threshold-input'),
            closingTimeInput: document.getElementById('closing-time'),
            btnOpenStore: document.getElementById('btn-open-store'),
            btnCloseStore: document.getElementById('btn-close-store'),
            btnResetSimulation: document.getElementById('btn-reset-simulation'),
            btnSaveConfig: document.getElementById('btn-save-config')
        };
        
        this.initializeCharts();
        this.setupEventListeners();
        this.setupUIControls();
        
        console.log('📊 Dashboard inicializado');
    }

    /**
     * Inicializa los gráficos de Chart.js
     */
    initializeCharts() {
        // Gráfico de tiempo real
        this.createRealTimeChart();
        
        // Gráfico de patrón diario
        this.createDailyPatternChart();
    }

    /**
     * Crea el gráfico de consumo en tiempo real
     */
    createRealTimeChart() {
        const ctx = document.getElementById('realTimeChart').getContext('2d');
        
        this.charts.realTime = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Consumo Actual (W)',
                    data: [],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointHoverRadius: 5
                }, {
                    label: 'Umbral de Cierre',
                    data: [],
                    borderColor: '#dc2626',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                const label = context.dataset.label || '';
                                const value = context.parsed.y;
                                if (label.includes('Consumo')) {
                                    return `${label}: ${value} W`;
                                }
                                return `${label}: ${value} W`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Tiempo'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Consumo (W)'
                        },
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                },
                animation: {
                    duration: 0 // Desactivar animaciones para tiempo real
                }
            }
        });
    }

    /**
     * Crea el gráfico de patrón de consumo diario
     */
    createDailyPatternChart() {
        const ctx = document.getElementById('dailyChart').getContext('2d');
        
        // Datos del patrón típico de consumo por hora
        const hours = Array.from({length: 24}, (_, i) => `${i}:00`);
        const normalPattern = [
            85, 82, 80, 83, 85, 90,           // 0-5 AM
            120, 150, 180,                     // 6-8 AM
            450, 520, 680, 850, 820, 750,     // 9-14 PM
            600, 580, 620, 700, 650,          // 15-19 PM
            120, 100, 90, 85                  // 20-23 PM
        ];
        
        this.charts.daily = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: hours,
                datasets: [{
                    label: 'Patrón Normal (W)',
                    data: normalPattern,
                    backgroundColor: 'rgba(5, 150, 105, 0.6)',
                    borderColor: '#059669',
                    borderWidth: 1
                }, {
                    label: 'Consumo Actual (W)',
                    data: Array(24).fill(0),
                    backgroundColor: 'rgba(37, 99, 235, 0.6)',
                    borderColor: '#2563eb',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.dataset.label || '';
                                const value = context.parsed.y;
                                return `${label}: ${value} W`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Hora del Día'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Consumo (W)'
                        },
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    }
                }
            }
        });
    }

    /**
     * Configura los event listeners
     */
    setupEventListeners() {
        // Eventos del simulador de energía
        document.addEventListener('consumptionUpdate', (event) => {
            this.updateConsumptionDisplay(event.detail);
            this.updateRealTimeChart(event.detail);
        });

        document.addEventListener('storeStatusUpdate', (event) => {
            this.updateStoreStatus(event.detail);
        });

        document.addEventListener('anomalyDetected', (event) => {
            this.showAnomalyAlert(event.detail);
        });

        document.addEventListener('forgottenEquipment', (event) => {
            this.showForgottenEquipmentAlert(event.detail);
        });
    }

    /**
     * Configura los controles de la interfaz
     */
    setupUIControls() {
        // Botón abrir local
        this.elements.btnOpenStore.addEventListener('click', () => {
            if (window.energySimulator) {
                window.energySimulator.openStore();
                this.showSuccessAlert('Local abierto', 'Equipos principales activados correctamente');
            }
        });

        // Botón cerrar local
        this.elements.btnCloseStore.addEventListener('click', () => {
            if (window.energySimulator) {
                window.energySimulator.closeStore();
                this.showSuccessAlert('Local cerrado', 'Equipos no críticos desactivados para ahorro energético');
            }
        });

        // Botón reiniciar simulación
        this.elements.btnResetSimulation.addEventListener('click', () => {
            if (window.energySimulator) {
                window.energySimulator.resetSimulation();
                this.clearCharts();
                this.clearAlerts();
                this.showInfoAlert('Simulación reiniciada', 'Todos los datos han sido restablecidos');
            }
        });

        // Botón guardar configuración
        this.elements.btnSaveConfig.addEventListener('click', () => {
            this.saveConfiguration();
        });

        // Actualización en tiempo real del umbral
        this.elements.thresholdInput.addEventListener('input', (e) => {
            const threshold = parseInt(e.target.value);
            if (window.anomalyDetector && threshold >= 50 && threshold <= 1000) {
                window.anomalyDetector.updateThreshold(threshold);
                this.updateThresholdLine(threshold);
            }
        });
    }

    /**
     * Actualiza la visualización del consumo actual
     */
    updateConsumptionDisplay(data) {
        const { consumption, cost, storeOpen } = data;
        
        // Actualizar consumo actual
        this.elements.currentConsumption.textContent = `${consumption} W`;
        
        // Cambiar color según el estado
        if (!storeOpen && consumption > parseInt(this.elements.thresholdInput.value)) {
            this.elements.currentConsumption.className = 'text-2xl font-bold text-red-600';
        } else if (storeOpen) {
            this.elements.currentConsumption.className = 'text-2xl font-bold text-blue-600';
        } else {
            this.elements.currentConsumption.className = 'text-2xl font-bold text-green-600';
        }
        
        // Actualizar ahorro mensual estimado
        if (window.energySimulator) {
            const monthlySavings = window.energySimulator.calculateMonthlySavings();
            this.elements.monthlySavings.textContent = `S/ ${monthlySavings.toFixed(2)}`;
        }
    }

    /**
     * Actualiza el gráfico de tiempo real
     */
    updateRealTimeChart(data) {
        const { consumption, timestamp } = data;
        const timeLabel = timestamp.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        
        const chart = this.charts.realTime;
        const threshold = parseInt(this.elements.thresholdInput.value);
        
        // Agregar nuevo punto
        chart.data.labels.push(timeLabel);
        chart.data.datasets[0].data.push(consumption);
        chart.data.datasets[1].data.push(threshold);
        
        // Mantener solo los últimos 20 puntos
        if (chart.data.labels.length > 20) {
            chart.data.labels.shift();
            chart.data.datasets[0].data.shift();
            chart.data.datasets[1].data.shift();
        }
        
        chart.update('none'); // Sin animación para mejor performance
        
        // Actualizar gráfico diario
        this.updateDailyChart(data);
    }

    /**
     * Actualiza el gráfico de patrón diario
     */
    updateDailyChart(data) {
        const { consumption, timestamp } = data;
        const hour = timestamp.getHours();
        
        // Actualizar consumo actual en la hora correspondiente
        this.charts.daily.data.datasets[1].data[hour] = consumption;
        this.charts.daily.update('none');
    }

    /**
     * Actualiza la línea de umbral en el gráfico
     */
    updateThresholdLine(threshold) {
        const chart = this.charts.realTime;
        chart.data.datasets[1].data = chart.data.datasets[1].data.map(() => threshold);
        chart.update('none');
    }

    /**
     * Actualiza el estado del local
     */
    updateStoreStatus(data) {
        const { isOpen } = data;
        
        if (isOpen) {
            this.elements.storeStatus.textContent = 'Abierto';
            this.elements.storeStatus.className = 'text-2xl font-bold text-green-600';
            this.elements.storeIcon.className = 'fas fa-store text-green-600 text-xl';
            
            // Actualizar botones
            this.elements.btnOpenStore.disabled = true;
            this.elements.btnOpenStore.classList.add('btn-disabled');
            this.elements.btnCloseStore.disabled = false;
            this.elements.btnCloseStore.classList.remove('btn-disabled');
        } else {
            this.elements.storeStatus.textContent = 'Cerrado';
            this.elements.storeStatus.className = 'text-2xl font-bold text-red-600';
            this.elements.storeIcon.className = 'fas fa-store-slash text-red-600 text-xl';
            
            // Actualizar botones
            this.elements.btnOpenStore.disabled = false;
            this.elements.btnOpenStore.classList.remove('btn-disabled');
            this.elements.btnCloseStore.disabled = true;
            this.elements.btnCloseStore.classList.add('btn-disabled');
        }
    }

    /**
     * Muestra una alerta de anomalía detectada
     */
    showAnomalyAlert(anomaly) {
        const { consumption, timestamp, severity, recommendations, costImpact } = anomaly;
        
        const alertHtml = `
            <div class="alert alert-danger p-4 rounded-lg shadow-md mb-4 pulse">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <i class="fas fa-exclamation-triangle text-red-600 text-xl"></i>
                    </div>
                    <div class="ml-3 flex-1">
                        <h4 class="text-lg font-semibold text-red-800">
                            🚨 Anomalía Energética Detectada
                        </h4>
                        <p class="mt-1 text-red-700">
                            <strong>Consumo:</strong> ${consumption}W a las ${timestamp.toLocaleTimeString('es-ES')}
                            <br><strong>Severidad:</strong> ${severity.toUpperCase()}
                            <br><strong>Costo adicional:</strong> S/ ${costImpact.daily.toFixed(2)}/día
                        </p>
                        
                        ${recommendations.length > 0 ? `
                            <div class="mt-3">
                                <strong class="text-red-800">Recomendaciones:</strong>
                                <ul class="mt-1 list-disc list-inside text-sm text-red-700">
                                    ${recommendations.map(rec => `
                                        <li><strong>${rec.action}:</strong> ${rec.description} 
                                        <span class="text-green-600">(Ahorro: ${rec.estimatedSaving})</span></li>
                                    `).join('')}
                                </ul>
                            </div>
                        ` : ''}
                        
                        <div class="mt-3 flex space-x-2">
                            <button onclick="this.parentElement.parentElement.parentElement.parentElement.remove()" 
                                    class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
                                <i class="fas fa-times mr-1"></i>Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.addAlert(alertHtml);
    }

    /**
     * Muestra alerta de equipo olvidado
     */
    showForgottenEquipmentAlert(data) {
        const { equipment, power, timestamp } = data;
        
        const alertHtml = `
            <div class="alert alert-warning p-4 rounded-lg shadow-md mb-4">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <i class="fas fa-lightbulb text-yellow-600 text-xl"></i>
                    </div>
                    <div class="ml-3 flex-1">
                        <h4 class="text-lg font-semibold text-yellow-800">
                            💡 Posible Equipo Olvidado
                        </h4>
                        <p class="mt-1 text-yellow-700">
                            Se detectó actividad del equipo: <strong>${equipment}</strong> (${power}W)
                            <br>Hora: ${timestamp.toLocaleTimeString('es-ES')}
                            <br>Considere verificar si debe estar encendido.
                        </p>
                        
                        <div class="mt-3 flex space-x-2">
                            <button onclick="this.parentElement.parentElement.parentElement.parentElement.remove()" 
                                    class="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded text-sm">
                                <i class="fas fa-check mr-1"></i>Entendido
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        this.addAlert(alertHtml);
    }

    /**
     * Muestra alerta de éxito
     */
    showSuccessAlert(title, message) {
        const alertHtml = `
            <div class="alert alert-success p-4 rounded-lg shadow-md mb-4">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <i class="fas fa-check-circle text-green-600 text-xl"></i>
                    </div>
                    <div class="ml-3 flex-1">
                        <h4 class="text-lg font-semibold text-green-800">${title}</h4>
                        <p class="mt-1 text-green-700">${message}</p>
                    </div>
                    <button onclick="this.parentElement.parentElement.remove()" 
                            class="text-green-600 hover:text-green-800">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        this.addAlert(alertHtml);
        
        // Auto-remove después de 5 segundos
        setTimeout(() => {
            const alerts = this.alertsContainer.querySelectorAll('.alert-success');
            if (alerts.length > 0) {
                alerts[0].remove();
            }
        }, 5000);
    }

    /**
     * Muestra alerta informativa
     */
    showInfoAlert(title, message) {
        const alertHtml = `
            <div class="alert alert-info p-4 rounded-lg shadow-md mb-4">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <i class="fas fa-info-circle text-blue-600 text-xl"></i>
                    </div>
                    <div class="ml-3 flex-1">
                        <h4 class="text-lg font-semibold text-blue-800">${title}</h4>
                        <p class="mt-1 text-blue-700">${message}</p>
                    </div>
                    <button onclick="this.parentElement.parentElement.remove()" 
                            class="text-blue-600 hover:text-blue-800">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        this.addAlert(alertHtml);
        
        // Auto-remove después de 4 segundos
        setTimeout(() => {
            const alerts = this.alertsContainer.querySelectorAll('.alert-info');
            if (alerts.length > 0) {
                alerts[0].remove();
            }
        }, 4000);
    }

    /**
     * Agrega una alerta al contenedor
     */
    addAlert(alertHtml) {
        this.alertsContainer.insertAdjacentHTML('afterbegin', alertHtml);
        this.currentAlerts.push(Date.now());
        
        // Limitar número de alertas
        while (this.currentAlerts.length > this.maxAlerts) {
            const alerts = this.alertsContainer.querySelectorAll('.alert');
            if (alerts.length > 0) {
                alerts[alerts.length - 1].remove();
            }
            this.currentAlerts.shift();
        }
    }

    /**
     * Limpia todas las alertas
     */
    clearAlerts() {
        this.alertsContainer.innerHTML = '';
        this.currentAlerts = [];
    }

    /**
     * Limpia los gráficos
     */
    clearCharts() {
        // Limpiar gráfico de tiempo real
        this.charts.realTime.data.labels = [];
        this.charts.realTime.data.datasets[0].data = [];
        this.charts.realTime.data.datasets[1].data = [];
        this.charts.realTime.update();
        
        // Resetear gráfico diario
        this.charts.daily.data.datasets[1].data = Array(24).fill(0);
        this.charts.daily.update();
    }

    /**
     * Guarda la configuración del usuario
     */
    saveConfiguration() {
        const threshold = parseInt(this.elements.thresholdInput.value);
        const closingTime = this.elements.closingTimeInput.value;
        const closingHour = parseInt(closingTime.split(':')[0]);
        
        // Validar valores
        if (threshold < 50 || threshold > 1000) {
            this.showWarningAlert('Configuración Inválida', 'El umbral debe estar entre 50W y 1000W');
            return;
        }
        
        // Actualizar detector de anomalías
        if (window.anomalyDetector) {
            window.anomalyDetector.updateThreshold(threshold);
            window.anomalyDetector.updateSchedule(9, closingHour); // Apertura fija a las 9 AM
        }
        
        // Guardar en localStorage
        localStorage.setItem('guardianConfig', JSON.stringify({
            threshold,
            closingTime: closingHour,
            savedAt: new Date().toISOString()
        }));
        
        this.showSuccessAlert('Configuración Guardada', 
            `Umbral: ${threshold}W, Cierre: ${closingTime}`);
    }

    /**
     * Carga la configuración guardada
     */
    loadConfiguration() {
        const saved = localStorage.getItem('guardianConfig');
        if (saved) {
            try {
                const config = JSON.parse(saved);
                this.elements.thresholdInput.value = config.threshold;
                this.elements.closingTimeInput.value = `${config.closingTime}:00`;
                
                // Aplicar configuración
                if (window.anomalyDetector) {
                    window.anomalyDetector.updateThreshold(config.threshold);
                    window.anomalyDetector.updateSchedule(9, config.closingTime);
                }
                
                console.log('⚙️ Configuración cargada desde localStorage');
            } catch (error) {
                console.warn('Error cargando configuración:', error);
            }
        }
    }

    /**
     * Muestra alerta de advertencia
     */
    showWarningAlert(title, message) {
        const alertHtml = `
            <div class="alert alert-warning p-4 rounded-lg shadow-md mb-4">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <i class="fas fa-exclamation-triangle text-yellow-600 text-xl"></i>
                    </div>
                    <div class="ml-3 flex-1">
                        <h4 class="text-lg font-semibold text-yellow-800">${title}</h4>
                        <p class="mt-1 text-yellow-700">${message}</p>
                    </div>
                    <button onclick="this.parentElement.parentElement.remove()" 
                            class="text-yellow-600 hover:text-yellow-800">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        this.addAlert(alertHtml);
    }

    /**
     * Inicializa el dashboard (llamar después de cargar)
     */
    initialize() {
        this.loadConfiguration();
        this.updateUserInterface();
        this.showInfoAlert('Sistema Iniciado', 
            'Guardián de Cierre está monitoreando el consumo energético de su local');
    }

    /**
     * Actualiza la interfaz con información del usuario
     */
    updateUserInterface() {
        // Verificar si hay datos de usuario registrado
        if (window.registration && window.registration.isRegistered) {
            const userData = window.registration.getUserData();
            
            // Mostrar información del usuario en el header
            const userInfo = document.getElementById('user-info');
            const userName = document.getElementById('user-name');
            const businessName = document.getElementById('business-name');
            const userMenuBtn = document.getElementById('user-menu-btn');
            
            if (userInfo && userName && businessName) {
                userName.textContent = `${userData.user.firstName} ${userData.user.lastName}`;
                businessName.textContent = userData.business.name;
                userInfo.style.display = 'block';
                
                if (userMenuBtn) {
                    userMenuBtn.style.display = 'block';
                    userMenuBtn.onclick = () => this.showUserMenu();
                }
            }

            // Configurar alertas específicas para el tipo de negocio
            this.configureBusinessAlerts(userData.business);
        }
    }

    /**
     * Configura alertas específicas según el tipo de negocio
     */
    configureBusinessAlerts(businessData) {
        const businessType = businessData.type;
        const profile = businessData.businessProfile;
        
        // Personalizar umbrales según el negocio
        if (this.elements.thresholdInput) {
            const suggestedThreshold = Math.max(100, Math.floor(profile.avgConsumption * 0.15));
            this.elements.thresholdInput.value = suggestedThreshold;
        }
        
        // Configurar horarios según el negocio
        if (this.elements.closingTimeInput && businessData.schedule) {
            this.elements.closingTimeInput.value = businessData.schedule.closing;
        }
        
        console.log(`🏪 Dashboard configurado para: ${profile.name}`);
    }

    /**
     * Muestra menú de usuario
     */
    showUserMenu() {
        if (!window.registration || !window.registration.isRegistered) return;
        
        const userData = window.registration.getUserData();
        
        const menuHtml = `
            <div id="user-menu-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
                    <div class="bg-green-600 text-white p-4 rounded-t-lg">
                        <h3 class="text-lg font-bold flex items-center">
                            <i class="fas fa-user-cog mr-2"></i>
                            Perfil de Usuario
                        </h3>
                    </div>
                    
                    <div class="p-6 space-y-4">
                        <div class="border-b pb-4">
                            <h4 class="font-semibold text-gray-800 mb-2">Información Personal</h4>
                            <p class="text-sm text-gray-600">
                                <strong>Nombre:</strong> ${userData.user.firstName} ${userData.user.lastName}<br>
                                <strong>Teléfono:</strong> ${userData.user.phone}<br>
                                ${userData.user.email ? `<strong>Email:</strong> ${userData.user.email}<br>` : ''}
                                <strong>Registrado:</strong> ${new Date(userData.user.registeredAt).toLocaleDateString('es-ES')}
                            </p>
                        </div>
                        
                        <div class="border-b pb-4">
                            <h4 class="font-semibold text-gray-800 mb-2">Información del Negocio</h4>
                            <p class="text-sm text-gray-600">
                                <strong>Negocio:</strong> ${userData.business.name}<br>
                                <strong>Tipo:</strong> ${userData.business.businessProfile.name}<br>
                                ${userData.business.ruc ? `<strong>RUC:</strong> ${userData.business.ruc}<br>` : ''}
                                <strong>Dirección:</strong> ${userData.business.address.street}, ${userData.business.address.district}<br>
                                <strong>Horario:</strong> ${userData.business.schedule.opening} - ${userData.business.schedule.closing}
                                ${userData.business.area ? `<br><strong>Área:</strong> ${userData.business.area} m²` : ''}
                                ${userData.business.monthlyBill ? `<br><strong>Factura mensual:</strong> S/ ${userData.business.monthlyBill.toFixed(2)}` : ''}
                            </p>
                        </div>
                        
                        <div class="flex flex-col sm:flex-row gap-2">
                            <button onclick="window.registration.showRegistrationModal()" 
                                    class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors text-sm">
                                <i class="fas fa-edit mr-1"></i>Editar Información
                            </button>
                            <button onclick="document.getElementById('user-menu-modal').remove()" 
                                    class="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors text-sm">
                                <i class="fas fa-times mr-1"></i>Cerrar
                            </button>
                        </div>
                        
                        ${userData.user.isDemo ? `
                            <div class="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
                                <p class="text-yellow-800 text-sm">
                                    <i class="fas fa-info-circle mr-1"></i>
                                    Está usando el <strong>Modo Demo</strong>. Los datos no se guardan permanentemente.
                                </p>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', menuHtml);
        
        // Cerrar al hacer clic fuera del modal
        document.getElementById('user-menu-modal').addEventListener('click', (e) => {
            if (e.target.id === 'user-menu-modal') {
                e.target.remove();
            }
        });
    }
}

// Exportar para uso global
window.EnergyDashboard = EnergyDashboard;
/**
 * Sistema de Registro de Usuarios y Empresas
 * Maneja el registro inicial y almacenamiento de datos del cliente
 */

class UserRegistrationSystem {
    constructor() {
        this.userData = null;
        this.businessData = null;
        this.isRegistered = false;
        
        // Tipos de negocio predefinidos con consumos típicos
        this.businessTypes = {
            'tienda': { 
                name: 'Tienda de Abarrotes', 
                avgConsumption: 300, 
                peakHours: '10:00-19:00',
                equipment: ['lights', 'refrigerator', 'cashRegister', 'securitySystem']
            },
            'farmacia': { 
                name: 'Farmacia', 
                avgConsumption: 400, 
                peakHours: '08:00-22:00',
                equipment: ['lights', 'refrigerator', 'computer', 'printer', 'securitySystem', 'airConditioner']
            },
            'panaderia': { 
                name: 'Panadería', 
                avgConsumption: 800, 
                peakHours: '06:00-20:00',
                equipment: ['lights', 'refrigerator', 'cashRegister', 'securitySystem']
            },
            'restaurante': { 
                name: 'Restaurante', 
                avgConsumption: 1200, 
                peakHours: '11:00-23:00',
                equipment: ['lights', 'refrigerator', 'microwave', 'coffeeMachine', 'cashRegister', 'securitySystem']
            },
            'oficina': { 
                name: 'Oficina', 
                avgConsumption: 600, 
                peakHours: '09:00-18:00',
                equipment: ['lights', 'computer', 'printer', 'coffeeMachine', 'airConditioner', 'securitySystem']
            },
            'salon': { 
                name: 'Salón de Belleza', 
                avgConsumption: 500, 
                peakHours: '09:00-19:00',
                equipment: ['lights', 'computer', 'airConditioner', 'securitySystem']
            },
            'taller': { 
                name: 'Taller', 
                avgConsumption: 900, 
                peakHours: '08:00-18:00',
                equipment: ['lights', 'computer', 'securitySystem']
            },
            'otro': { 
                name: 'Otro tipo de negocio', 
                avgConsumption: 400, 
                peakHours: '09:00-18:00',
                equipment: ['lights', 'securitySystem']
            }
        };

        console.log('👤 Sistema de registro inicializado');
    }

    /**
     * Verifica si el usuario ya está registrado
     */
    checkRegistration() {
        try {
            const userData = localStorage.getItem('guardian_user_data');
            const businessData = localStorage.getItem('guardian_business_data');
            
            if (userData && businessData) {
                this.userData = JSON.parse(userData);
                this.businessData = JSON.parse(businessData);
                this.isRegistered = true;
                
                console.log('✅ Usuario ya registrado:', this.userData.firstName, this.userData.lastName);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error verificando registro:', error);
            return false;
        }
    }

    /**
     * Muestra el modal de registro
     */
    showRegistrationModal() {
        // Crear overlay del modal
        const modalOverlay = document.createElement('div');
        modalOverlay.id = 'registration-modal';
        modalOverlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        
        modalOverlay.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
                <div class="bg-green-600 text-white p-6 rounded-t-lg">
                    <h2 class="text-2xl font-bold flex items-center">
                        <i class="fas fa-user-plus mr-3"></i>
                        Bienvenido a Guardián de Cierre
                    </h2>
                    <p class="mt-2 text-green-100">Complete su registro para comenzar a ahorrar energía</p>
                </div>
                
                <form id="registration-form" class="p-6 space-y-6">
                    <!-- Datos Personales -->
                    <div class="border-b pb-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-user text-blue-600 mr-2"></i>
                            Datos Personales
                        </h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Nombres <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="firstName" required
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                       placeholder="Ej: Juan Carlos">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Apellidos <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="lastName" required
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                       placeholder="Ej: Pérez García">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Teléfono <span class="text-red-500">*</span>
                                </label>
                                <input type="tel" id="phone" required
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                       placeholder="Ej: 987 654 321"
                                       pattern="[0-9]{3}[0-9]{3}[0-9]{3}">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Email
                                </label>
                                <input type="email" id="email"
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                       placeholder="Ej: juan@email.com">
                            </div>
                        </div>
                    </div>

                    <!-- Datos de la Empresa -->
                    <div class="border-b pb-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-building text-green-600 mr-2"></i>
                            Datos de la Empresa
                        </h3>
                        <div class="space-y-4">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Nombre del Negocio <span class="text-red-500">*</span>
                                    </label>
                                    <input type="text" id="businessName" required
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: Bodega San José">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        RUC (opcional)
                                    </label>
                                    <input type="text" id="ruc" maxlength="11"
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: 20123456789"
                                           pattern="[0-9]{11}">
                                </div>
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Tipo de Negocio <span class="text-red-500">*</span>
                                </label>
                                <select id="businessType" required
                                        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent">
                                    <option value="">Seleccione el tipo de negocio</option>
                                    ${Object.entries(this.businessTypes).map(([key, value]) => 
                                        `<option value="${key}">${value.name}</option>`
                                    ).join('')}
                                </select>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Área Aproximada (m²)
                                    </label>
                                    <input type="number" id="businessArea" min="1" max="1000"
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: 50">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Factura Eléctrica Mensual (S/)
                                    </label>
                                    <input type="number" id="monthlyBill" min="0" step="0.01"
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: 150.50">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Dirección -->
                    <div class="border-b pb-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-map-marker-alt text-yellow-600 mr-2"></i>
                            Ubicación del Negocio
                        </h3>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Dirección <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="address" required
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                       placeholder="Ej: Jr. Los Olivos 123">
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Distrito <span class="text-red-500">*</span>
                                    </label>
                                    <input type="text" id="district" required
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: San Isidro">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Provincia <span class="text-red-500">*</span>
                                    </label>
                                    <input type="text" id="province" required
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: Lima" value="Lima">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">
                                        Región <span class="text-red-500">*</span>
                                    </label>
                                    <input type="text" id="region" required
                                           class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                           placeholder="Ej: Lima" value="Lima">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Horarios -->
                    <div class="pb-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-clock text-purple-600 mr-2"></i>
                            Horarios de Operación
                        </h3>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Hora de Apertura <span class="text-red-500">*</span>
                                </label>
                                <input type="time" id="openingTime" required value="09:00"
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">
                                    Hora de Cierre <span class="text-red-500">*</span>
                                </label>
                                <input type="time" id="closingTime" required value="20:00"
                                       class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent">
                            </div>
                        </div>
                        <div class="mt-3">
                            <label class="flex items-center">
                                <input type="checkbox" id="weekendsOpen" class="mr-2 rounded">
                                <span class="text-sm text-gray-700">Mi negocio también abre los fines de semana</span>
                            </label>
                        </div>
                    </div>

                    <!-- Términos y Condiciones -->
                    <div class="border-t pt-6">
                        <label class="flex items-start">
                            <input type="checkbox" id="acceptTerms" required class="mt-1 mr-3 rounded">
                            <span class="text-sm text-gray-700">
                                Acepto que mis datos sean almacenados localmente en mi navegador para el funcionamiento de Guardián de Cierre. 
                                Los datos no se envían a servidores externos y permanecen en mi dispositivo.
                                <a href="#" class="text-green-600 hover:underline ml-1">Ver política de privacidad</a>
                            </span>
                        </label>
                    </div>

                    <!-- Botones -->
                    <div class="flex flex-col sm:flex-row gap-3 pt-6">
                        <button type="submit" 
                                class="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                            <i class="fas fa-save mr-2"></i>
                            Registrar y Comenzar
                        </button>
                        <button type="button" id="demo-mode"
                                class="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                            <i class="fas fa-eye mr-2"></i>
                            Modo Demo (Sin Registro)
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        // Configurar eventos del formulario
        this.setupRegistrationEvents();
    }

    /**
     * Configura los eventos del formulario de registro
     */
    setupRegistrationEvents() {
        const form = document.getElementById('registration-form');
        const demoButton = document.getElementById('demo-mode');
        
        // Evento de envío del formulario
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processRegistration();
        });

        // Modo demo
        demoButton.addEventListener('click', () => {
            this.setupDemoMode();
        });

        // Actualización automática de horarios según tipo de negocio
        const businessTypeSelect = document.getElementById('businessType');
        businessTypeSelect.addEventListener('change', (e) => {
            const businessType = this.businessTypes[e.target.value];
            if (businessType) {
                const [opening, closing] = businessType.peakHours.split('-');
                document.getElementById('openingTime').value = opening;
                document.getElementById('closingTime').value = closing;
            }
        });

        // Validación de RUC
        const rucInput = document.getElementById('ruc');
        rucInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 11);
        });

        // Validación de teléfono
        const phoneInput = document.getElementById('phone');
        phoneInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 9);
        });
    }

    /**
     * Procesa el registro del usuario
     */
    processRegistration() {
        try {
            // Validar formulario
            if (!this.validateForm()) {
                return;
            }

            // Recopilar datos del usuario
            this.userData = {
                firstName: document.getElementById('firstName').value.trim(),
                lastName: document.getElementById('lastName').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                email: document.getElementById('email').value.trim(),
                registeredAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            };

            // Recopilar datos del negocio
            this.businessData = {
                name: document.getElementById('businessName').value.trim(),
                ruc: document.getElementById('ruc').value.trim(),
                type: document.getElementById('businessType').value,
                area: parseFloat(document.getElementById('businessArea').value) || null,
                monthlyBill: parseFloat(document.getElementById('monthlyBill').value) || null,
                address: {
                    street: document.getElementById('address').value.trim(),
                    district: document.getElementById('district').value.trim(),
                    province: document.getElementById('province').value.trim(),
                    region: document.getElementById('region').value.trim()
                },
                schedule: {
                    opening: document.getElementById('openingTime').value,
                    closing: document.getElementById('closingTime').value,
                    weekendsOpen: document.getElementById('weekendsOpen').checked
                },
                businessProfile: this.businessTypes[document.getElementById('businessType').value],
                registeredAt: new Date().toISOString()
            };

            // Guardar en localStorage
            localStorage.setItem('guardian_user_data', JSON.stringify(this.userData));
            localStorage.setItem('guardian_business_data', JSON.stringify(this.businessData));

            this.isRegistered = true;

            // Cerrar modal y continuar
            this.closeModal();
            
            // Configurar sistema según el perfil del negocio
            this.configureSystemForBusiness();

            // Mostrar mensaje de bienvenida personalizado
            this.showWelcomeMessage();

            console.log('✅ Usuario registrado exitosamente:', this.userData.firstName, this.businessData.name);

        } catch (error) {
            console.error('Error en el registro:', error);
            this.showError('Ocurrió un error al guardar los datos. Por favor, intente nuevamente.');
        }
    }

    /**
     * Configura el modo demo
     */
    setupDemoMode() {
        this.userData = {
            firstName: 'Usuario',
            lastName: 'Demo',
            phone: '999999999',
            email: 'demo@guardian.com',
            registeredAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            isDemo: true
        };

        this.businessData = {
            name: 'Comercio Demo',
            type: 'tienda',
            area: 45,
            monthlyBill: 120,
            address: {
                street: 'Av. Demo 123',
                district: 'Lima',
                province: 'Lima',
                region: 'Lima'
            },
            schedule: {
                opening: '09:00',
                closing: '20:00',
                weekendsOpen: true
            },
            businessProfile: this.businessTypes.tienda,
            registeredAt: new Date().toISOString(),
            isDemo: true
        };

        this.isRegistered = true;
        this.closeModal();
        this.configureSystemForBusiness();
        this.showWelcomeMessage();

        console.log('🎮 Modo demo activado');
    }

    /**
     * Valida el formulario de registro
     */
    validateForm() {
        const requiredFields = [
            'firstName', 'lastName', 'phone', 'businessName', 
            'businessType', 'address', 'district', 'province', 
            'region', 'openingTime', 'closingTime'
        ];

        for (const field of requiredFields) {
            const element = document.getElementById(field);
            if (!element.value.trim()) {
                this.showError(`Por favor, complete el campo: ${element.previousElementSibling.textContent.replace(' *', '')}`);
                element.focus();
                return false;
            }
        }

        // Validar términos
        if (!document.getElementById('acceptTerms').checked) {
            this.showError('Debe aceptar los términos y condiciones para continuar');
            return false;
        }

        // Validar teléfono
        const phone = document.getElementById('phone').value.trim();
        if (phone.length !== 9 || !/^9\d{8}$/.test(phone)) {
            this.showError('El teléfono debe tener 9 dígitos y comenzar con 9');
            return false;
        }

        // Validar RUC si se proporciona
        const ruc = document.getElementById('ruc').value.trim();
        if (ruc && ruc.length !== 11) {
            this.showError('El RUC debe tener exactamente 11 dígitos');
            return false;
        }

        return true;
    }

    /**
     * Configura el sistema según el perfil del negocio
     */
    configureSystemForBusiness() {
        if (!window.energySimulator || !window.anomalyDetector) {
            // Si aún no están disponibles, configurar cuando estén listos
            setTimeout(() => this.configureSystemForBusiness(), 1000);
            return;
        }

        const profile = this.businessData.businessProfile;
        const schedule = this.businessData.schedule;

        // Configurar horarios
        const openingHour = parseInt(schedule.opening.split(':')[0]);
        const closingHour = parseInt(schedule.closing.split(':')[0]);

        if (window.anomalyDetector) {
            window.anomalyDetector.updateSchedule(openingHour, closingHour);
            
            // Ajustar umbral según tipo de negocio
            const threshold = Math.max(100, Math.floor(profile.avgConsumption * 0.15));
            window.anomalyDetector.updateThreshold(threshold);
        }

        // Configurar equipos del simulador según el tipo de negocio
        if (window.energySimulator && profile.equipment) {
            const simulator = window.energySimulator;
            
            // Desactivar todos los equipos primero
            Object.keys(simulator.equipment).forEach(equipName => {
                simulator.equipment[equipName].status = false;
            });
            
            // Activar solo los equipos relevantes para el negocio
            profile.equipment.forEach(equipName => {
                if (simulator.equipment[equipName]) {
                    if (equipName === 'refrigerator' || equipName === 'securitySystem') {
                        simulator.equipment[equipName].status = true; // Siempre encendidos
                    }
                }
            });
        }

        console.log('⚙️ Sistema configurado para:', this.businessData.type, 'con horarios:', schedule.opening, '-', schedule.closing);
    }

    /**
     * Muestra mensaje de bienvenida personalizado
     */
    showWelcomeMessage() {
        const userName = this.userData.firstName;
        const businessName = this.businessData.name;
        const businessType = this.businessData.businessProfile.name;

        setTimeout(() => {
            if (window.dashboard) {
                const message = `¡Hola ${userName}! Guardián de Cierre está configurado para "${businessName}" (${businessType}). 
                               El sistema monitoreará su consumo y le ayudará a ahorrar hasta un 20% en su factura eléctrica mensual.`;
                
                window.dashboard.showInfoAlert('¡Bienvenido!', message);
            }
        }, 2000);
    }

    /**
     * Cierra el modal de registro
     */
    closeModal() {
        const modal = document.getElementById('registration-modal');
        if (modal) {
            modal.remove();
        }
    }

    /**
     * Muestra mensaje de error
     */
    showError(message) {
        // Crear o actualizar alerta de error
        let errorAlert = document.querySelector('.registration-error');
        
        if (!errorAlert) {
            errorAlert = document.createElement('div');
            errorAlert.className = 'registration-error bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4';
            document.getElementById('registration-form').prepend(errorAlert);
        }

        errorAlert.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-triangle mr-2"></i>
                <span>${message}</span>
            </div>
        `;

        // Auto-remove después de 5 segundos
        setTimeout(() => {
            if (errorAlert) {
                errorAlert.remove();
            }
        }, 5000);
    }

    /**
     * Obtiene los datos del usuario registrado
     */
    getUserData() {
        return {
            user: this.userData,
            business: this.businessData,
            isRegistered: this.isRegistered
        };
    }

    /**
     * Actualiza los datos del usuario
     */
    updateUserData(newUserData, newBusinessData) {
        if (newUserData) {
            this.userData = { ...this.userData, ...newUserData };
            localStorage.setItem('guardian_user_data', JSON.stringify(this.userData));
        }

        if (newBusinessData) {
            this.businessData = { ...this.businessData, ...newBusinessData };
            localStorage.setItem('guardian_business_data', JSON.stringify(this.businessData));
        }

        console.log('📝 Datos de usuario actualizados');
    }

    /**
     * Elimina el registro (para testing o reset)
     */
    clearRegistration() {
        localStorage.removeItem('guardian_user_data');
        localStorage.removeItem('guardian_business_data');
        this.userData = null;
        this.businessData = null;
        this.isRegistered = false;
        
        console.log('🗑️ Registro eliminado');
    }
}

// Exportar para uso global
window.UserRegistrationSystem = UserRegistrationSystem;
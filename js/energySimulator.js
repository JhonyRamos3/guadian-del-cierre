/**
 * Simulador de Consumo Energético para Comercios
 * Basado en patrones reales de consumo en Perú
 */

class EnergySimulator {
    constructor() {
        this.isStoreOpen = false;
        this.currentHour = new Date().getHours();
        this.currentMinute = new Date().getMinutes();
        this.baseConsumption = 80; // Consumo base en watts (refrigeración, seguridad)
        this.peakConsumption = 1200; // Consumo pico durante horas de trabajo
        this.currentConsumption = 0;
        this.consumptionHistory = [];
        this.maxHistoryLength = 100;
        
        // Tarifas eléctricas según Osinergmin (S/ por kWh)
        this.electricityRate = 0.6847; // Tarifa promedio comercial en Lima
        
        // Patrones de consumo por hora (multiplicador del consumo base)
        this.hourlyPatterns = {
            // Horario nocturno/madrugada (local cerrado)
            0: 1.0, 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0,
            // Preparación y apertura
            6: 1.2, 7: 1.5, 8: 2.0,
            // Horario comercial
            9: 4.5, 10: 5.2, 11: 6.8, 12: 8.5, // Pico del mediodía
            13: 8.2, 14: 7.5, 15: 6.0, 16: 5.8, 17: 6.2, 18: 7.0, 19: 6.5,
            // Cierre y limpieza
            20: 3.0, 21: 2.0, 22: 1.5, 23: 1.2
        };
        
        // Equipos simulados y sus consumos
        this.equipment = {
            lights: { power: 240, status: false, priority: 'high' },
            computer: { power: 150, status: false, priority: 'medium' },
            printer: { power: 80, status: false, priority: 'low' },
            coffeeMachine: { power: 800, status: false, priority: 'high' },
            microwave: { power: 900, status: false, priority: 'medium' },
            airConditioner: { power: 1500, status: false, priority: 'high' },
            refrigerator: { power: 180, status: true, priority: 'critical' }, // Siempre encendido
            securitySystem: { power: 50, status: true, priority: 'critical' }, // Siempre encendido
            cashRegister: { power: 45, status: false, priority: 'medium' }
        };
        
        this.simulationInterval = null;
        this.isSimulating = false;
    }

    /**
     * Inicia la simulación de consumo energético
     */
    startSimulation() {
        if (this.isSimulating) return;
        
        this.isSimulating = true;
        console.log('🔋 Iniciando simulador de consumo energético');
        
        // Actualizar cada 2 segundos para simular tiempo real
        this.simulationInterval = setInterval(() => {
            this.updateConsumption();
        }, 2000);
        
        // Simular apertura/cierre automático según horario
        this.scheduleStoreOperations();
    }

    /**
     * Detiene la simulación
     */
    stopSimulation() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        this.isSimulating = false;
        console.log('⏹️ Simulación detenida');
    }

    /**
     * Actualiza el consumo basado en el horario y estado del local
     */
    updateConsumption() {
        const now = new Date();
        this.currentHour = now.getHours();
        this.currentMinute = now.getMinutes();
        
        let totalConsumption = this.baseConsumption;
        
        if (this.isStoreOpen) {
            // Aplicar patrón horario
            const hourlyMultiplier = this.hourlyPatterns[this.currentHour] || 1.0;
            
            // Calcular consumo de equipos activos
            let equipmentConsumption = 0;
            for (const [name, equipment] of Object.entries(this.equipment)) {
                if (equipment.status) {
                    equipmentConsumption += equipment.power;
                }
            }
            
            // Agregar variabilidad aleatoria (±10%)
            const randomFactor = 0.9 + (Math.random() * 0.2);
            
            totalConsumption = (this.baseConsumption + equipmentConsumption) * hourlyMultiplier * randomFactor;
            
            // Simular picos ocasionales (electrodomésticos)
            if (Math.random() < 0.1) { // 10% de probabilidad
                totalConsumption += Math.random() * 300; // Pico adicional
            }
        } else {
            // Local cerrado - solo equipos críticos
            let criticalConsumption = 0;
            for (const [name, equipment] of Object.entries(this.equipment)) {
                if (equipment.status && equipment.priority === 'critical') {
                    criticalConsumption += equipment.power;
                }
            }
            
            totalConsumption = this.baseConsumption + criticalConsumption;
            
            // Simular posibles equipos olvidados encendidos
            if (Math.random() < 0.05) { // 5% probabilidad de equipos olvidados
                const forgottenEquipment = ['lights', 'computer', 'coffeeMachine'];
                const forgotten = forgottenEquipment[Math.floor(Math.random() * forgottenEquipment.length)];
                totalConsumption += this.equipment[forgotten].power;
                
                // Disparar evento de equipo olvidado
                this.triggerForgottenEquipmentAlert(forgotten);
            }
        }
        
        this.currentConsumption = Math.round(totalConsumption);
        
        // Guardar en historial
        this.addToHistory({
            timestamp: now,
            consumption: this.currentConsumption,
            storeOpen: this.isStoreOpen,
            hour: this.currentHour
        });
        
        // Disparar evento de actualización
        this.dispatchConsumptionUpdate();
    }

    /**
     * Abre el local y activa equipos principales
     */
    openStore() {
        this.isStoreOpen = true;
        
        // Activar equipos básicos
        this.equipment.lights.status = true;
        this.equipment.computer.status = true;
        this.equipment.cashRegister.status = true;
        
        // Activar equipos según horario
        if (this.currentHour >= 9 && this.currentHour <= 19) {
            this.equipment.coffeeMachine.status = true;
            if (this.currentHour >= 11 && this.currentHour <= 15) {
                this.equipment.microwave.status = true;
            }
        }
        
        console.log('🏪 Local abierto - Equipos activados');
        this.dispatchStoreStatusUpdate();
    }

    /**
     * Cierra el local y desactiva equipos no críticos
     */
    closeStore() {
        this.isStoreOpen = false;
        
        // Desactivar equipos no críticos
        for (const [name, equipment] of Object.entries(this.equipment)) {
            if (equipment.priority !== 'critical') {
                equipment.status = false;
            }
        }
        
        console.log('🔒 Local cerrado - Equipos no críticos desactivados');
        this.dispatchStoreStatusUpdate();
    }

    /**
     * Programa operaciones automáticas del local
     */
    scheduleStoreOperations() {
        // Verificar cada minuto si debe abrir/cerrar automáticamente
        setInterval(() => {
            const hour = new Date().getHours();
            
            // Abrir a las 9:00 AM
            if (hour === 9 && !this.isStoreOpen) {
                this.openStore();
            }
            
            // Cerrar a las 8:00 PM
            if (hour === 20 && this.isStoreOpen) {
                this.closeStore();
            }
        }, 60000); // Cada minuto
    }

    /**
     * Agrega datos al historial de consumo
     */
    addToHistory(data) {
        this.consumptionHistory.push(data);
        
        // Mantener solo los últimos registros
        if (this.consumptionHistory.length > this.maxHistoryLength) {
            this.consumptionHistory.shift();
        }
    }

    /**
     * Obtiene el historial de consumo
     */
    getConsumptionHistory(hours = 24) {
        const cutoffTime = new Date(Date.now() - (hours * 60 * 60 * 1000));
        return this.consumptionHistory.filter(record => record.timestamp >= cutoffTime);
    }

    /**
     * Calcula el costo del consumo en soles peruanos
     */
    calculateCost(consumptionWh) {
        const kWh = consumptionWh / 1000;
        return kWh * this.electricityRate;
    }

    /**
     * Calcula el ahorro potencial mensual
     */
    calculateMonthlySavings() {
        const averageWastePerHour = 200; // Watts de desperdicio promedio
        const wasteHoursPerDay = 12; // Horas de posible desperdicio
        const daysPerMonth = 30;
        
        const monthlyWasteKWh = (averageWastePerHour * wasteHoursPerDay * daysPerMonth) / 1000;
        const potentialSavings = monthlyWasteKWh * this.electricityRate;
        
        return potentialSavings * 0.7; // 70% de eficiencia del sistema
    }

    /**
     * Dispara alerta de equipo olvidado
     */
    triggerForgottenEquipmentAlert(equipmentName) {
        const event = new CustomEvent('forgottenEquipment', {
            detail: {
                equipment: equipmentName,
                power: this.equipment[equipmentName].power,
                timestamp: new Date()
            }
        });
        document.dispatchEvent(event);
    }

    /**
     * Dispara evento de actualización de consumo
     */
    dispatchConsumptionUpdate() {
        const event = new CustomEvent('consumptionUpdate', {
            detail: {
                consumption: this.currentConsumption,
                timestamp: new Date(),
                storeOpen: this.isStoreOpen,
                cost: this.calculateCost(this.currentConsumption)
            }
        });
        document.dispatchEvent(event);
    }

    /**
     * Dispara evento de cambio de estado del local
     */
    dispatchStoreStatusUpdate() {
        const event = new CustomEvent('storeStatusUpdate', {
            detail: {
                isOpen: this.isStoreOpen,
                timestamp: new Date()
            }
        });
        document.dispatchEvent(event);
    }

    /**
     * Reinicia la simulación
     */
    resetSimulation() {
        this.consumptionHistory = [];
        this.currentConsumption = 0;
        
        // Resetear equipos
        for (const [name, equipment] of Object.entries(this.equipment)) {
            if (equipment.priority === 'critical') {
                equipment.status = true;
            } else {
                equipment.status = false;
            }
        }
        
        console.log('🔄 Simulación reiniciada');
    }

    /**
     * Obtiene el estado actual del simulador
     */
    getStatus() {
        return {
            isStoreOpen: this.isStoreOpen,
            currentConsumption: this.currentConsumption,
            currentHour: this.currentHour,
            equipment: this.equipment,
            isSimulating: this.isSimulating,
            historyLength: this.consumptionHistory.length
        };
    }
}

// Exportar para uso global
window.EnergySimulator = EnergySimulator;
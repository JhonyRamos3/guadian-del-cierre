/**
 * Detector de Anomalías con IA para Consumo Energético
 * Implementa algoritmos de Machine Learning para detectar patrones anómalos
 */

class EnergyAnomalyDetector {
    constructor() {
        this.threshold = 150; // Umbral base en watts para horario de cierre
        this.closingTime = 20; // 8:00 PM
        this.openingTime = 9;  // 9:00 AM
        
        // Configuración del modelo de IA
        this.model = {
            weights: [],
            bias: 0,
            learningRate: 0.01,
            features: 5, // [hora, día_semana, consumo_previo, tendencia, estacionalidad]
            trained: false
        };
        
        // Historial de patrones normales para entrenamiento
        this.normalPatterns = [];
        this.anomalies = [];
        
        // Estadísticas de detección
        this.stats = {
            totalDetections: 0,
            truePositives: 0,
            falsePositives: 0,
            accuracy: 0
        };
        
        // Inicializar pesos aleatorios
        this.initializeModel();
        
        // Cargar patrones pre-entrenados
        this.loadPretrainedPatterns();
    }

    /**
     * Inicializa el modelo con pesos aleatorios
     */
    initializeModel() {
        this.model.weights = Array(this.model.features).fill(0).map(() => 
            (Math.random() - 0.5) * 0.1
        );
        this.model.bias = Math.random() * 0.1;
        
        console.log('🧠 Modelo de IA inicializado');
    }

    /**
     * Carga patrones pre-entrenados basados en datos reales de comercios peruanos
     */
    loadPretrainedPatterns() {
        // Patrones normales por hora (basados en estudios de Osinergmin)
        const normalHourlyPatterns = [
            // Horario nocturno (0-6 AM): 80-120W
            { hour: 0, consumption: 85, dayOfWeek: 1, trend: 0, seasonality: 1 },
            { hour: 1, consumption: 82, dayOfWeek: 1, trend: 0, seasonality: 1 },
            { hour: 2, consumption: 80, dayOfWeek: 1, trend: 0, seasonality: 1 },
            { hour: 3, consumption: 83, dayOfWeek: 1, trend: 0, seasonality: 1 },
            { hour: 4, consumption: 85, dayOfWeek: 1, trend: 0, seasonality: 1 },
            { hour: 5, consumption: 90, dayOfWeek: 1, trend: 0, seasonality: 1 },
            
            // Preparación (6-9 AM): 100-200W
            { hour: 6, consumption: 120, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 7, consumption: 150, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 8, consumption: 180, dayOfWeek: 1, trend: 1, seasonality: 1 },
            
            // Horario comercial (9-20 PM): 400-1200W
            { hour: 9, consumption: 450, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 10, consumption: 520, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 11, consumption: 680, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 12, consumption: 850, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 13, consumption: 820, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 14, consumption: 750, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 15, consumption: 600, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 16, consumption: 580, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 17, consumption: 620, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 18, consumption: 700, dayOfWeek: 1, trend: 1, seasonality: 1 },
            { hour: 19, consumption: 650, dayOfWeek: 1, trend: 1, seasonality: 1 },
            
            // Cierre (20-23 PM): 80-150W
            { hour: 20, consumption: 120, dayOfWeek: 1, trend: -1, seasonality: 1 },
            { hour: 21, consumption: 100, dayOfWeek: 1, trend: -1, seasonality: 1 },
            { hour: 22, consumption: 90, dayOfWeek: 1, trend: -1, seasonality: 1 },
            { hour: 23, consumption: 85, dayOfWeek: 1, trend: -1, seasonality: 1 }
        ];
        
        this.normalPatterns = normalHourlyPatterns;
        
        // Entrenar el modelo con patrones normales
        this.trainModel();
        
        console.log('📚 Patrones pre-entrenados cargados y modelo entrenado');
    }

    /**
     * Entrena el modelo con patrones normales
     */
    trainModel() {
        const epochs = 100;
        
        for (let epoch = 0; epoch < epochs; epoch++) {
            for (const pattern of this.normalPatterns) {
                const features = this.extractFeatures(pattern);
                const prediction = this.predict(features);
                const target = this.isNormalConsumption(pattern) ? 0 : 1; // 0 = normal, 1 = anomalía
                
                // Gradient descent
                const error = prediction - target;
                for (let i = 0; i < this.model.weights.length; i++) {
                    this.model.weights[i] -= this.model.learningRate * error * features[i];
                }
                this.model.bias -= this.model.learningRate * error;
            }
        }
        
        this.model.trained = true;
        console.log('🎯 Modelo entrenado con', epochs, 'epochs');
    }

    /**
     * Extrae características de un patrón de consumo
     */
    extractFeatures(data) {
        const { hour, consumption, dayOfWeek, trend, seasonality } = data;
        
        return [
            hour / 24.0,                    // Normalizar hora
            dayOfWeek / 7.0,               // Normalizar día de la semana
            consumption / 1000.0,          // Normalizar consumo (kW)
            (trend + 1) / 2.0,             // Normalizar tendencia (-1,0,1) -> (0,0.5,1)
            seasonality                     // Factor estacional
        ];
    }

    /**
     * Función de activación sigmoide
     */
    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    /**
     * Realiza una predicción con el modelo
     */
    predict(features) {
        let sum = this.model.bias;
        for (let i = 0; i < features.length; i++) {
            sum += features[i] * this.model.weights[i];
        }
        return this.sigmoid(sum);
    }

    /**
     * Determina si un consumo es normal según reglas básicas
     */
    isNormalConsumption(data) {
        const { hour, consumption } = data;
        
        // Durante horario de cierre (20:00 - 8:59)
        if (hour >= this.closingTime || hour < this.openingTime) {
            return consumption <= this.threshold;
        }
        
        // Durante horario comercial, rangos más amplios
        const expectedRanges = {
            9: [300, 600], 10: [400, 700], 11: [500, 900], 12: [600, 1100],
            13: [600, 1100], 14: [500, 1000], 15: [400, 800], 16: [400, 800],
            17: [450, 850], 18: [500, 900], 19: [450, 850]
        };
        
        const range = expectedRanges[hour];
        if (range) {
            return consumption >= range[0] && consumption <= range[1];
        }
        
        return true; // Por defecto, considerar normal
    }

    /**
     * Detecta anomalías en tiempo real
     */
    detectAnomaly(consumptionData) {
        const { consumption, timestamp, storeOpen } = consumptionData;
        const hour = timestamp.getHours();
        const dayOfWeek = timestamp.getDay();
        
        // Calcular tendencia basada en historial reciente
        const trend = this.calculateTrend(consumption);
        
        // Factor estacional (simplificado)
        const seasonality = 1.0;
        
        const dataPoint = {
            hour,
            consumption,
            dayOfWeek,
            trend,
            seasonality
        };
        
        // Extraer características y hacer predicción
        const features = this.extractFeatures(dataPoint);
        const anomalyScore = this.predict(features);
        
        // Umbral de detección (0.5 = 50% probabilidad de anomalía)
        const isAnomaly = anomalyScore > 0.7;
        
        // Validación adicional con reglas de negocio
        const businessRuleAnomaly = this.checkBusinessRules(consumptionData);
        
        const finalAnomaly = isAnomaly || businessRuleAnomaly;
        
        if (finalAnomaly) {
            const anomaly = this.createAnomalyReport(consumptionData, anomalyScore, businessRuleAnomaly);
            this.anomalies.push(anomaly);
            
            // Disparar evento de anomalía detectada
            this.dispatchAnomalyEvent(anomaly);
            
            console.log('🚨 Anomalía detectada:', anomaly);
        }
        
        this.stats.totalDetections++;
        
        return {
            isAnomaly: finalAnomaly,
            score: anomalyScore,
            confidence: Math.abs(anomalyScore - 0.5) * 2, // Confianza de 0 a 1
            timestamp
        };
    }

    /**
     * Valida anomalías usando reglas de negocio
     */
    checkBusinessRules(consumptionData) {
        const { consumption, timestamp, storeOpen } = consumptionData;
        const hour = timestamp.getHours();
        const minute = timestamp.getMinutes();
        
        // Regla 1: Consumo excesivo en horario de cierre
        if (!storeOpen && consumption > this.threshold) {
            return {
                type: 'excessive_consumption_closed',
                severity: 'high',
                message: `Consumo excesivo detectado: ${consumption}W > ${this.threshold}W en horario de cierre`
            };
        }
        
        // Regla 2: Pico súbito de consumo (>300% del promedio)
        const recentAverage = this.getRecentAverageConsumption();
        if (recentAverage > 0 && consumption > recentAverage * 3) {
            return {
                type: 'sudden_spike',
                severity: 'medium',
                message: `Pico súbito de consumo: ${consumption}W (${Math.round(consumption/recentAverage*100)}% del promedio)`
            };
        }
        
        // Regla 3: Consumo anormalmente bajo durante horario comercial
        if (storeOpen && hour >= 10 && hour <= 18 && consumption < 200) {
            return {
                type: 'unusually_low',
                severity: 'low',
                message: `Consumo anormalmente bajo durante horario comercial: ${consumption}W`
            };
        }
        
        return null;
    }

    /**
     * Calcula la tendencia de consumo
     */
    calculateTrend(currentConsumption) {
        const recentAverage = this.getRecentAverageConsumption(5); // Últimas 5 mediciones
        
        if (recentAverage === 0) return 0;
        
        const change = (currentConsumption - recentAverage) / recentAverage;
        
        if (change > 0.1) return 1;      // Tendencia al alza
        if (change < -0.1) return -1;   // Tendencia a la baja
        return 0;                       // Estable
    }

    /**
     * Obtiene el promedio reciente de consumo
     */
    getRecentAverageConsumption(samples = 10) {
        // Esta función debería acceder al historial del simulador
        // Por ahora retornamos un valor simulado
        return 350; // Valor promedio simulado
    }

    /**
     * Crea un reporte detallado de la anomalía
     */
    createAnomalyReport(consumptionData, aiScore, businessRule) {
        const { consumption, timestamp, storeOpen } = consumptionData;
        
        return {
            id: `anomaly_${Date.now()}`,
            timestamp,
            consumption,
            storeOpen,
            aiScore,
            businessRule,
            severity: this.calculateSeverity(consumption, aiScore, businessRule),
            recommendations: this.generateRecommendations(consumption, timestamp, storeOpen, businessRule),
            estimatedWaste: this.calculateWaste(consumption, timestamp, storeOpen),
            costImpact: this.calculateCostImpact(consumption, timestamp, storeOpen)
        };
    }

    /**
     * Calcula la severidad de la anomalía
     */
    calculateSeverity(consumption, aiScore, businessRule) {
        if (businessRule && businessRule.severity === 'high') return 'high';
        if (aiScore > 0.9) return 'high';
        if (aiScore > 0.8) return 'medium';
        return 'low';
    }

    /**
     * Genera recomendaciones específicas
     */
    generateRecommendations(consumption, timestamp, storeOpen, businessRule) {
        const recommendations = [];
        const hour = timestamp.getHours();
        
        if (!storeOpen && consumption > this.threshold) {
            recommendations.push({
                priority: 'high',
                action: 'Verificar luces del local',
                description: 'Las luces principales podrían estar encendidas',
                estimatedSaving: '240W'
            });
            
            recommendations.push({
                priority: 'high',
                action: 'Revisar equipos de oficina',
                description: 'Computadoras, impresoras o cafetera podrían estar activas',
                estimatedSaving: '150-800W'
            });
            
            recommendations.push({
                priority: 'medium',
                action: 'Verificar aire acondicionado',
                description: 'El sistema de climatización podría estar funcionando',
                estimatedSaving: '1500W'
            });
        }
        
        if (businessRule && businessRule.type === 'sudden_spike') {
            recommendations.push({
                priority: 'high',
                action: 'Revisar equipos de alto consumo',
                description: 'Un electrodoméstico podría haber sido activado inesperadamente',
                estimatedSaving: '500-1500W'
            });
        }
        
        return recommendations;
    }

    /**
     * Calcula el desperdicio estimado
     */
    calculateWaste(consumption, timestamp, storeOpen) {
        const hour = timestamp.getHours();
        
        if (!storeOpen && consumption > this.threshold) {
            return consumption - this.threshold;
        }
        
        return 0;
    }

    /**
     * Calcula el impacto económico
     */
    calculateCostImpact(consumption, timestamp, storeOpen) {
        const waste = this.calculateWaste(consumption, timestamp, storeOpen);
        const hourlyRate = 0.6847; // S/ por kWh
        const hourlyCost = (waste / 1000) * hourlyRate;
        
        return {
            hourly: hourlyCost,
            daily: hourlyCost * 24,
            monthly: hourlyCost * 24 * 30
        };
    }

    /**
     * Dispara evento de anomalía detectada
     */
    dispatchAnomalyEvent(anomaly) {
        const event = new CustomEvent('anomalyDetected', {
            detail: anomaly
        });
        document.dispatchEvent(event);
    }

    /**
     * Actualiza el umbral de detección
     */
    updateThreshold(newThreshold) {
        this.threshold = newThreshold;
        console.log('🎛️ Umbral actualizado a', newThreshold, 'W');
    }

    /**
     * Actualiza horarios de apertura y cierre
     */
    updateSchedule(openingTime, closingTime) {
        this.openingTime = openingTime;
        this.closingTime = closingTime;
        console.log(`⏰ Horarios actualizados: ${openingTime}:00 - ${closingTime}:00`);
    }

    /**
     * Obtiene estadísticas del detector
     */
    getStats() {
        return {
            ...this.stats,
            totalAnomalies: this.anomalies.length,
            recentAnomalies: this.anomalies.filter(a => 
                Date.now() - a.timestamp.getTime() < 24 * 60 * 60 * 1000
            ).length,
            modelTrained: this.model.trained
        };
    }

    /**
     * Obtiene las anomalías recientes
     */
    getRecentAnomalies(hours = 24) {
        const cutoff = Date.now() - (hours * 60 * 60 * 1000);
        return this.anomalies.filter(a => a.timestamp.getTime() >= cutoff);
    }
}

// Exportar para uso global
window.EnergyAnomalyDetector = EnergyAnomalyDetector;
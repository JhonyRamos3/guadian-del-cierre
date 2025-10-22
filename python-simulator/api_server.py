#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
API REST Server para Simulador de Lavandería
Permite comunicación bidireccional entre la webapp y el simulador Python
"""

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import json
import threading
import time
from datetime import datetime, timedelta
import logging
from laundry_simulator import LaundrySimulator, EquipmentStatus, AutomationMode

# Configurar logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Crear aplicación Flask
app = Flask(__name__)
CORS(app)  # Permitir CORS para la webapp

# Instancia global del simulador
simulator = None
simulator_thread = None

def initialize_simulator():
    """Inicializa y ejecuta el simulador en un hilo separado"""
    global simulator, simulator_thread
    
    if simulator is None:
        simulator = LaundrySimulator()
        simulator.start_simulation()
        logger.info("🚀 Simulador de lavandería iniciado")
    
    return simulator

# Endpoints de la API

@app.route('/', methods=['GET'])
def home():
    """Endpoint de bienvenida"""
    return jsonify({
        "service": "Guardián de Cierre - API Simulador Lavandería",
        "version": "1.0.0",
        "status": "active",
        "timestamp": datetime.now().isoformat(),
        "endpoints": {
            "status": "/api/status",
            "equipment": "/api/equipment",
            "sensors": "/api/sensors",
            "consumption": "/api/consumption",
            "control": "/api/control",
            "events": "/api/events"
        }
    })

@app.route('/api/status', methods=['GET'])
def get_system_status():
    """Obtiene el estado general del sistema"""
    try:
        sim = initialize_simulator()
        status = sim.get_status()
        
        return jsonify({
            "success": True,
            "data": status,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo estado: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/equipment', methods=['GET'])
def get_equipment():
    """Obtiene lista completa de equipos"""
    try:
        sim = initialize_simulator()
        equipment_list = sim.get_equipment_list()
        
        # Agregar información adicional útil para la webapp
        for equipment in equipment_list:
            equipment['status_text'] = equipment['status']
            equipment['automation_text'] = equipment['automation_mode']
            equipment['is_controllable'] = equipment['can_be_controlled']
            equipment['priority_text'] = {1: 'Baja', 2: 'Media', 3: 'Alta', 4: 'Crítica'}.get(equipment['priority'], 'Desconocida')
        
        return jsonify({
            "success": True,
            "data": equipment_list,
            "total": len(equipment_list),
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo equipos: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/equipment/<equipment_id>', methods=['GET'])
def get_equipment_detail(equipment_id):
    """Obtiene detalle de un equipo específico"""
    try:
        sim = initialize_simulator()
        
        if equipment_id not in sim.equipment:
            return jsonify({
                "success": False,
                "error": f"Equipo no encontrado: {equipment_id}",
                "timestamp": datetime.now().isoformat()
            }), 404
        
        equipment = sim.equipment[equipment_id]
        equipment_data = {
            "id": equipment.id,
            "name": equipment.name,
            "type": equipment.type,
            "power_consumption": equipment.power_consumption,
            "status": equipment.status.value,
            "automation_mode": equipment.automation_mode.value,
            "location": equipment.location,
            "can_be_controlled": equipment.can_be_controlled,
            "is_critical": equipment.is_critical,
            "priority": equipment.priority,
            "cycle_time": equipment.cycle_time,
            "current_cycle_remaining": equipment.current_cycle_remaining,
            "last_used": equipment.last_used.isoformat() if equipment.last_used else None,
            "current_consumption": equipment.power_consumption if equipment.status in [EquipmentStatus.ON, EquipmentStatus.WORKING] else 0
        }
        
        return jsonify({
            "success": True,
            "data": equipment_data,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo detalle del equipo: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/sensors', methods=['GET'])
def get_sensors():
    """Obtiene datos de todos los sensores"""
    try:
        sim = initialize_simulator()
        sensors_data = sim.get_sensors_data()
        
        return jsonify({
            "success": True,
            "data": sensors_data,
            "total": len(sensors_data),
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo sensores: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/sensors/<sensor_type>', methods=['GET'])
def get_sensors_by_type(sensor_type):
    """Obtiene sensores filtrados por tipo"""
    try:
        sim = initialize_simulator()
        sensors_data = sim.get_sensors_data()
        
        filtered_sensors = [sensor for sensor in sensors_data if sensor['type'] == sensor_type]
        
        return jsonify({
            "success": True,
            "data": filtered_sensors,
            "total": len(filtered_sensors),
            "sensor_type": sensor_type,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo sensores por tipo: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/consumption', methods=['GET'])
def get_consumption_data():
    """Obtiene datos de consumo"""
    try:
        sim = initialize_simulator()
        
        # Parámetros opcionales
        hours = request.args.get('hours', default=24, type=int)
        include_details = request.args.get('details', default='false').lower() == 'true'
        
        consumption_history = sim.get_consumption_history(hours)
        
        # Datos resumidos
        current_consumption = sim.laundry_status.total_consumption
        
        # Estadísticas básicas
        if consumption_history:
            consumptions = [record['total_consumption'] for record in consumption_history]
            avg_consumption = sum(consumptions) / len(consumptions)
            max_consumption = max(consumptions)
            min_consumption = min(consumptions)
        else:
            avg_consumption = max_consumption = min_consumption = 0
        
        response_data = {
            "current": {
                "consumption": current_consumption,
                "timestamp": datetime.now().isoformat(),
                "is_open": sim.laundry_status.is_open,
                "customers": sim.laundry_status.current_customers
            },
            "statistics": {
                "period_hours": hours,
                "average_consumption": round(avg_consumption, 2),
                "max_consumption": max_consumption,
                "min_consumption": min_consumption,
                "total_records": len(consumption_history)
            }
        }
        
        if include_details:
            response_data["history"] = consumption_history
        
        return jsonify({
            "success": True,
            "data": response_data,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo consumo: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/consumption/realtime', methods=['GET'])
def get_realtime_consumption():
    """Obtiene consumo en tiempo real para integración con Guardián de Cierre"""
    try:
        sim = initialize_simulator()
        
        # Datos en formato compatible con el sistema existente
        data = {
            "consumption": sim.laundry_status.total_consumption,
            "timestamp": datetime.now(),
            "storeOpen": sim.laundry_status.is_open,
            "cost": (sim.laundry_status.total_consumption / 1000) * 0.6847,  # Tarifa Osinergmin
            "source": "python_simulator",
            "location": "Lavandería Automatizada",
            "equipment_count": len([eq for eq in sim.equipment.values() if eq.status in [EquipmentStatus.ON, EquipmentStatus.WORKING]])
        }
        
        return jsonify({
            "success": True,
            "data": data,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo consumo tiempo real: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/control/equipment/<equipment_id>', methods=['POST'])
def control_equipment(equipment_id):
    """Controla un equipo específico"""
    try:
        sim = initialize_simulator()
        
        data = request.get_json()
        if not data or 'action' not in data:
            return jsonify({
                "success": False,
                "error": "Acción requerida en el cuerpo de la petición",
                "timestamp": datetime.now().isoformat()
            }), 400
        
        action = data['action']
        result = sim.control_equipment(equipment_id, action)
        
        return jsonify({
            "success": result['success'],
            "message": result['message'],
            "equipment_id": equipment_id,
            "action": action,
            "timestamp": datetime.now().isoformat(),
            "equipment": result.get('equipment')
        })
    
    except Exception as e:
        logger.error(f"Error controlando equipo: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/control/equipment/type/<equipment_type>', methods=['POST'])
def control_equipment_by_type(equipment_type):
    """Controla todos los equipos de un tipo"""
    try:
        sim = initialize_simulator()
        
        data = request.get_json()
        if not data or 'action' not in data:
            return jsonify({
                "success": False,
                "error": "Acción requerida en el cuerpo de la petición",
                "timestamp": datetime.now().isoformat()
            }), 400
        
        action = data['action']
        result = sim.control_all_equipment(equipment_type, action)
        
        return jsonify({
            "success": result['success'],
            "message": result['message'],
            "equipment_type": equipment_type,
            "action": action,
            "results": result.get('results', []),
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error controlando equipos por tipo: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/control/emergency', methods=['POST'])
def emergency_shutdown():
    """Apagado de emergencia"""
    try:
        sim = initialize_simulator()
        
        result = sim.emergency_shutdown()
        
        return jsonify({
            "success": result['success'],
            "message": result['message'],
            "results": result.get('results', []),
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error en apagado de emergencia: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/automation/toggle', methods=['POST'])
def toggle_automation():
    """Activa/desactiva la automatización"""
    try:
        sim = initialize_simulator()
        
        data = request.get_json()
        enabled = data.get('enabled', not sim.laundry_status.automation_active)
        
        sim.laundry_status.automation_active = enabled
        sim._log_event(f"Automatización {'activada' if enabled else 'desactivada'} remotamente", 
                      "remote_control", datetime.now())
        
        return jsonify({
            "success": True,
            "message": f"Automatización {'activada' if enabled else 'desactivada'}",
            "automation_active": enabled,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error cambiando automatización: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/events', methods=['GET'])
def get_events():
    """Obtiene log de eventos"""
    try:
        sim = initialize_simulator()
        
        limit = request.args.get('limit', default=50, type=int)
        event_type = request.args.get('type', default=None)
        
        events = sim.get_events_log(limit)
        
        if event_type:
            events = [event for event in events if event['type'] == event_type]
        
        return jsonify({
            "success": True,
            "data": events,
            "total": len(events),
            "limit": limit,
            "filter_type": event_type,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error obteniendo eventos: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/business/hours', methods=['GET', 'POST'])
def manage_business_hours():
    """Gestiona horarios del negocio"""
    try:
        sim = initialize_simulator()
        
        if request.method == 'GET':
            return jsonify({
                "success": True,
                "data": {
                    "opening": sim.business_hours['opening'].strftime('%H:%M'),
                    "closing": sim.business_hours['closing'].strftime('%H:%M'),
                    "weekends_open": sim.business_hours['weekends_open'],
                    "currently_open": sim.laundry_status.is_open
                },
                "timestamp": datetime.now().isoformat()
            })
        
        elif request.method == 'POST':
            data = request.get_json()
            
            if 'opening' in data:
                opening_time = datetime.strptime(data['opening'], '%H:%M').time()
                sim.business_hours['opening'] = opening_time
            
            if 'closing' in data:
                closing_time = datetime.strptime(data['closing'], '%H:%M').time()
                sim.business_hours['closing'] = closing_time
            
            if 'weekends_open' in data:
                sim.business_hours['weekends_open'] = bool(data['weekends_open'])
            
            sim._log_event("Horarios de negocio actualizados remotamente", "remote_control", datetime.now())
            
            return jsonify({
                "success": True,
                "message": "Horarios actualizados correctamente",
                "data": {
                    "opening": sim.business_hours['opening'].strftime('%H:%M'),
                    "closing": sim.business_hours['closing'].strftime('%H:%M'),
                    "weekends_open": sim.business_hours['weekends_open']
                },
                "timestamp": datetime.now().isoformat()
            })
    
    except Exception as e:
        logger.error(f"Error gestionando horarios: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/export', methods=['GET'])
def export_data():
    """Exporta todos los datos del sistema"""
    try:
        sim = initialize_simulator()
        
        export_data = sim.export_data()
        
        return jsonify({
            "success": True,
            "data": export_data,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error exportando datos: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

@app.route('/api/simulate/customer', methods=['POST'])
def simulate_customer_action():
    """Simula acciones de clientes para testing"""
    try:
        sim = initialize_simulator()
        
        data = request.get_json()
        action = data.get('action', 'enter')  # 'enter' o 'exit'
        
        if action == 'enter' and sim.laundry_status.current_customers < 8:
            sim.laundry_status.current_customers += 1
            sim.sensors["OS001"].value += 1
            sim._trigger_motion_sensors(["MS001", "MS002", "MS004"])
            sim._log_event(f"Cliente simulado ingresó (Total: {sim.laundry_status.current_customers})", 
                         "simulation", datetime.now())
            message = f"Cliente agregado. Total: {sim.laundry_status.current_customers}"
        
        elif action == 'exit' and sim.laundry_status.current_customers > 0:
            sim.laundry_status.current_customers -= 1
            sim._log_event(f"Cliente simulado salió (Total: {sim.laundry_status.current_customers})", 
                         "simulation", datetime.now())
            message = f"Cliente removido. Total: {sim.laundry_status.current_customers}"
        
        else:
            message = "No se pudo realizar la acción (límites de capacidad)"
        
        return jsonify({
            "success": True,
            "message": message,
            "current_customers": sim.laundry_status.current_customers,
            "timestamp": datetime.now().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error simulando cliente: {e}")
        return jsonify({
            "success": False,
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

# Manejo de errores

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "success": False,
        "error": "Endpoint no encontrado",
        "timestamp": datetime.now().isoformat()
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "success": False,
        "error": "Error interno del servidor",
        "timestamp": datetime.now().isoformat()
    }), 500

# Funciones de utilidad

def cleanup():
    """Limpieza al cerrar la aplicación"""
    global simulator
    if simulator:
        simulator.stop_simulation()
        logger.info("🧹 Simulador detenido al cerrar API")

import atexit
atexit.register(cleanup)

# Servidor principal
if __name__ == '__main__':
    logger.info("🌐 Iniciando API Server del Simulador de Lavandería...")
    logger.info("📡 Endpoints disponibles:")
    logger.info("   GET  /                              - Información general")
    logger.info("   GET  /api/status                    - Estado del sistema") 
    logger.info("   GET  /api/equipment                 - Lista de equipos")
    logger.info("   GET  /api/equipment/<id>            - Detalle de equipo")
    logger.info("   GET  /api/sensors                   - Datos de sensores")
    logger.info("   GET  /api/consumption               - Datos de consumo")
    logger.info("   GET  /api/consumption/realtime      - Consumo tiempo real")
    logger.info("   POST /api/control/equipment/<id>    - Controlar equipo")
    logger.info("   POST /api/control/equipment/type/<type> - Controlar por tipo")
    logger.info("   POST /api/control/emergency         - Apagado emergencia")
    logger.info("   GET  /api/events                    - Log de eventos")
    logger.info("   GET  /api/export                    - Exportar datos")
    logger.info("")
    logger.info("🚀 Servidor ejecutándose en http://localhost:5000")
    logger.info("🔗 La webapp puede conectarse a esta API para control en tiempo real")
    
    # Inicializar simulador al arrancar
    initialize_simulator()
    
    # Ejecutar servidor Flask
    app.run(
        host='localhost',
        port=5000,
        debug=False,  # En producción, cambiar a False
        threaded=True
    )
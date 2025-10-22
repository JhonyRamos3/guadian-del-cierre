#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Simulador de Lavandería Automatizada - Guardián de Cierre
Simula una lavandería completa con equipos IoT automatizados
"""

import json
import time
import random
import datetime
from typing import Dict, List, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import threading
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class EquipmentStatus(Enum):
    OFF = "apagado"
    ON = "encendido" 
    STANDBY = "standby"
    WORKING = "trabajando"
    ERROR = "error"
    MAINTENANCE = "mantenimiento"

class AutomationMode(Enum):
    MANUAL = "manual"
    AUTOMATIC = "automatico"
    SMART = "inteligente"
    ECO = "eco"

@dataclass
class Equipment:
    """Representa un equipo de la lavandería"""
    id: str
    name: str
    type: str
    power_consumption: int  # Watts
    status: EquipmentStatus
    automation_mode: AutomationMode
    location: str
    can_be_controlled: bool = True
    is_critical: bool = False
    priority: int = 1  # 1=baja, 2=media, 3=alta, 4=crítica
    last_used: Optional[datetime.datetime] = None
    cycle_time: int = 0  # Minutos para completar ciclo
    current_cycle_remaining: int = 0  # Minutos restantes del ciclo actual

@dataclass
class Sensor:
    """Representa un sensor IoT"""
    id: str
    name: str
    type: str
    location: str
    value: float
    unit: str
    status: bool = True
    last_reading: Optional[datetime.datetime] = None

@dataclass
class LaundryStatus:
    """Estado general de la lavandería"""
    is_open: bool
    current_customers: int
    total_consumption: int
    automation_active: bool
    emergency_mode: bool
    timestamp: datetime.datetime

class LaundrySimulator:
    """Simulador principal de la lavandería automatizada"""
    
    def __init__(self):
        self.is_running = False
        self.simulation_speed = 1.0  # 1.0 = tiempo real
        
        # Equipos de la lavandería
        self.equipment: Dict[str, Equipment] = {}
        self.sensors: Dict[str, Sensor] = {}
        
        # Estado del negocio
        self.business_hours = {
            'opening': datetime.time(7, 0),   # 7:00 AM
            'closing': datetime.time(22, 0),  # 10:00 PM
            'weekends_open': True
        }
        
        self.laundry_status = LaundryStatus(
            is_open=False,
            current_customers=0,
            total_consumption=0,
            automation_active=True,
            emergency_mode=False,
            timestamp=datetime.datetime.now()
        )
        
        # Histórico de datos
        self.consumption_history: List[Dict] = []
        self.events_log: List[Dict] = []
        
        # Thread para simulación
        self.simulation_thread = None
        
        # Inicializar equipos y sensores
        self._setup_equipment()
        self._setup_sensors()
        
        logger.info("🏭 Simulador de Lavandería inicializado")

    def _setup_equipment(self):
        """Configura todos los equipos de la lavandería"""
        
        # Equipos de lavado
        washing_machines = [
            Equipment("WM001", "Lavadora Industrial 1", "lavadora", 2200, EquipmentStatus.OFF, AutomationMode.SMART, "Área de Lavado", True, False, 3, cycle_time=45),
            Equipment("WM002", "Lavadora Industrial 2", "lavadora", 2200, EquipmentStatus.OFF, AutomationMode.SMART, "Área de Lavado", True, False, 3, cycle_time=45),
            Equipment("WM003", "Lavadora Industrial 3", "lavadora", 2200, EquipmentStatus.OFF, AutomationMode.SMART, "Área de Lavado", True, False, 3, cycle_time=45),
            Equipment("WM004", "Lavadora Doméstica 1", "lavadora", 800, EquipmentStatus.OFF, AutomationMode.SMART, "Área Auto-servicio", True, False, 2, cycle_time=35),
            Equipment("WM005", "Lavadora Doméstica 2", "lavadora", 800, EquipmentStatus.OFF, AutomationMode.SMART, "Área Auto-servicio", True, False, 2, cycle_time=35),
        ]
        
        # Equipos de secado
        dryers = [
            Equipment("DR001", "Secadora Industrial 1", "secadora", 3500, EquipmentStatus.OFF, AutomationMode.SMART, "Área de Secado", True, False, 3, cycle_time=60),
            Equipment("DR002", "Secadora Industrial 2", "secadora", 3500, EquipmentStatus.OFF, AutomationMode.SMART, "Área de Secado", True, False, 3, cycle_time=60),
            Equipment("DR003", "Secadora Doméstica 1", "secadora", 2000, EquipmentStatus.OFF, AutomationMode.SMART, "Área Auto-servicio", True, False, 2, cycle_time=45),
            Equipment("DR004", "Secadora Doméstica 2", "secadora", 2000, EquipmentStatus.OFF, AutomationMode.SMART, "Área Auto-servicio", True, False, 2, cycle_time=45),
        ]
        
        # Sistema de iluminación inteligente
        lighting = [
            Equipment("LT001", "Luces Área de Lavado", "iluminacion", 240, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Área de Lavado", True, False, 2),
            Equipment("LT002", "Luces Área de Secado", "iluminacion", 240, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Área de Secado", True, False, 2),
            Equipment("LT003", "Luces Auto-servicio", "iluminacion", 180, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Área Auto-servicio", True, False, 2),
            Equipment("LT004", "Luces Oficina", "iluminacion", 120, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Oficina", True, False, 1),
            Equipment("LT005", "Luces Exteriores", "iluminacion", 300, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Exterior", True, False, 3),
            Equipment("LT006", "Luces de Emergencia", "iluminacion", 50, EquipmentStatus.ON, AutomationMode.MANUAL, "General", False, True, 4),
        ]
        
        # Sistemas de climatización
        hvac = [
            Equipment("AC001", "Aire Acondicionado Principal", "climatizacion", 2800, EquipmentStatus.OFF, AutomationMode.SMART, "General", True, False, 2),
            Equipment("EX001", "Extractor de Humedad 1", "ventilacion", 350, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Área de Lavado", True, False, 3),
            Equipment("EX002", "Extractor de Humedad 2", "ventilacion", 350, EquipmentStatus.OFF, AutomationMode.AUTOMATIC, "Área de Secado", True, False, 3),
        ]
        
        # Equipos auxiliares y sistemas
        auxiliary = [
            Equipment("PU001", "Bomba de Agua", "bomba", 750, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Cuarto Técnico", True, True, 4),
            Equipment("HW001", "Calentador de Agua", "calentador", 4000, EquipmentStatus.STANDBY, AutomationMode.SMART, "Cuarto Técnico", True, True, 4),
            Equipment("CM001", "Compresor de Aire", "compresor", 1200, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Cuarto Técnico", True, False, 3),
            Equipment("PC001", "Computadora Principal", "informatico", 180, EquipmentStatus.ON, AutomationMode.MANUAL, "Oficina", True, False, 2),
            Equipment("PR001", "Impresora Tickets", "informatico", 45, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Oficina", True, False, 1),
            Equipment("SS001", "Sistema de Seguridad", "seguridad", 85, EquipmentStatus.ON, AutomationMode.MANUAL, "General", False, True, 4),
            Equipment("CM002", "Cámaras de Seguridad", "seguridad", 120, EquipmentStatus.ON, AutomationMode.MANUAL, "General", False, True, 4),
        ]
        
        # Dispensadores y sistemas de pago
        dispensers = [
            Equipment("DP001", "Dispensador Detergente 1", "dispensador", 25, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Área de Lavado", True, False, 2),
            Equipment("DP002", "Dispensador Detergente 2", "dispensador", 25, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Área de Lavado", True, False, 2),
            Equipment("DP003", "Dispensador Suavizante", "dispensador", 20, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Área de Lavado", True, False, 2),
            Equipment("PY001", "Terminal de Pago 1", "pago", 35, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Área Auto-servicio", True, False, 2),
            Equipment("PY002", "Terminal de Pago 2", "pago", 35, EquipmentStatus.STANDBY, AutomationMode.AUTOMATIC, "Oficina", True, False, 2),
        ]
        
        # Agregar todos los equipos al diccionario
        all_equipment = washing_machines + dryers + lighting + hvac + auxiliary + dispensers
        for equipment in all_equipment:
            self.equipment[equipment.id] = equipment
        
        logger.info(f"✅ {len(all_equipment)} equipos configurados")

    def _setup_sensors(self):
        """Configura todos los sensores IoT"""
        
        sensors_config = [
            # Sensores de movimiento
            Sensor("MS001", "Sensor Movimiento Entrada", "movimiento", "Entrada", 0.0, "detección"),
            Sensor("MS002", "Sensor Movimiento Área Lavado", "movimiento", "Área de Lavado", 0.0, "detección"),
            Sensor("MS003", "Sensor Movimiento Área Secado", "movimiento", "Área de Secado", 0.0, "detección"),
            Sensor("MS004", "Sensor Movimiento Auto-servicio", "movimiento", "Área Auto-servicio", 0.0, "detección"),
            Sensor("MS005", "Sensor Movimiento Oficina", "movimiento", "Oficina", 0.0, "detección"),
            
            # Sensores ambientales
            Sensor("TS001", "Temperatura Área Lavado", "temperatura", "Área de Lavado", 22.0, "°C"),
            Sensor("TS002", "Temperatura Área Secado", "temperatura", "Área de Secado", 25.0, "°C"),
            Sensor("TS003", "Temperatura Auto-servicio", "temperatura", "Área Auto-servicio", 23.0, "°C"),
            Sensor("HS001", "Humedad Área Lavado", "humedad", "Área de Lavado", 65.0, "%"),
            Sensor("HS002", "Humedad Área Secado", "humedad", "Área de Secado", 45.0, "%"),
            Sensor("HS003", "Humedad Auto-servicio", "humedad", "Área Auto-servicio", 55.0, "%"),
            
            # Sensores de luz
            Sensor("LS001", "Luz Natural Entrada", "luminosidad", "Entrada", 300.0, "lux"),
            Sensor("LS002", "Luz Área Lavado", "luminosidad", "Área de Lavado", 150.0, "lux"),
            Sensor("LS003", "Luz Área Secado", "luminosidad", "Área de Secado", 200.0, "lux"),
            Sensor("LS004", "Luz Auto-servicio", "luminosidad", "Área Auto-servicio", 250.0, "lux"),
            
            # Sensores de consumo eléctrico por circuito
            Sensor("PS001", "Consumo Circuito Lavado", "potencia", "Área de Lavado", 0.0, "W"),
            Sensor("PS002", "Consumo Circuito Secado", "potencia", "Área de Secado", 0.0, "W"),
            Sensor("PS003", "Consumo Circuito Iluminación", "potencia", "General", 0.0, "W"),
            Sensor("PS004", "Consumo Circuito Climatización", "potencia", "General", 0.0, "W"),
            Sensor("PS005", "Consumo Total", "potencia", "General", 0.0, "W"),
            
            # Sensores de agua
            Sensor("WS001", "Flujo de Agua Entrada", "flujo_agua", "Cuarto Técnico", 0.0, "L/min"),
            Sensor("WS002", "Presión de Agua", "presion_agua", "Cuarto Técnico", 2.5, "bar"),
            Sensor("WS003", "Temperatura Agua Caliente", "temperatura_agua", "Cuarto Técnico", 45.0, "°C"),
            
            # Sensores de vibración (para mantenimiento predictivo)
            Sensor("VS001", "Vibración Lavadora 1", "vibracion", "Área de Lavado", 0.2, "g"),
            Sensor("VS002", "Vibración Lavadora 2", "vibracion", "Área de Lavado", 0.15, "g"),
            Sensor("VS003", "Vibración Secadora 1", "vibracion", "Área de Secado", 0.18, "g"),
            
            # Sensores de ocupación
            Sensor("OS001", "Contador Personas Entrada", "contador", "Entrada", 0.0, "personas"),
            Sensor("OS002", "Ocupación Área Auto-servicio", "ocupacion", "Área Auto-servicio", 0.0, "personas"),
        ]
        
        for sensor in sensors_config:
            self.sensors[sensor.id] = sensor
            
        logger.info(f"✅ {len(sensors_config)} sensores IoT configurados")

    def start_simulation(self):
        """Inicia la simulación en un hilo separado"""
        if self.is_running:
            logger.warning("⚠️ La simulación ya está en ejecución")
            return
            
        self.is_running = True
        self.simulation_thread = threading.Thread(target=self._simulation_loop, daemon=True)
        self.simulation_thread.start()
        logger.info("🚀 Simulación iniciada")

    def stop_simulation(self):
        """Detiene la simulación"""
        self.is_running = False
        if self.simulation_thread:
            self.simulation_thread.join(timeout=2)
        logger.info("⏹️ Simulación detenida")

    def _simulation_loop(self):
        """Loop principal de la simulación"""
        while self.is_running:
            try:
                current_time = datetime.datetime.now()
                
                # Actualizar estado del negocio
                self._update_business_status(current_time)
                
                # Actualizar sensores
                self._update_sensors(current_time)
                
                # Automatización inteligente
                self._smart_automation(current_time)
                
                # Actualizar equipos (ciclos, estados)
                self._update_equipment_cycles(current_time)
                
                # Calcular consumo total
                self._calculate_total_consumption(current_time)
                
                # Guardar en histórico
                self._save_to_history(current_time)
                
                # Dormir según velocidad de simulación
                time.sleep(2.0 / self.simulation_speed)
                
            except Exception as e:
                logger.error(f"❌ Error en simulación: {e}")
                time.sleep(1)

    def _update_business_status(self, current_time: datetime.datetime):
        """Actualiza el estado del negocio (abierto/cerrado)"""
        current_time_only = current_time.time()
        is_weekend = current_time.weekday() >= 5  # Sábado=5, Domingo=6
        
        # Determinar si debe estar abierto
        should_be_open = True
        if is_weekend and not self.business_hours['weekends_open']:
            should_be_open = False
        elif (current_time_only < self.business_hours['opening'] or 
              current_time_only >= self.business_hours['closing']):
            should_be_open = False
            
        # Actualizar estado si cambió
        if self.laundry_status.is_open != should_be_open:
            self.laundry_status.is_open = should_be_open
            action = "🔓 APERTURA" if should_be_open else "🔒 CIERRE"
            self._log_event(f"{action} automático del local", "system", current_time)
            
            if should_be_open:
                self._open_business(current_time)
            else:
                self._close_business(current_time)
        
        # Simular flujo de clientes durante horario abierto
        if self.laundry_status.is_open:
            self._simulate_customer_flow(current_time)

    def _open_business(self, current_time: datetime.datetime):
        """Ejecuta rutina de apertura del negocio"""
        logger.info("🔓 Abriendo lavandería...")
        
        # Encender sistemas críticos
        self._set_equipment_status("PC001", EquipmentStatus.ON)  # Computadora
        self._set_equipment_status("PU001", EquipmentStatus.ON)  # Bomba de agua
        self._set_equipment_status("HW001", EquipmentStatus.ON)  # Calentador
        
        # Activar iluminación según sensores de luz
        self._auto_lighting_control(current_time)
        
        # Activar climatización si es necesario
        if self.sensors["TS001"].value > 26 or self.sensors["TS001"].value < 18:
            self._set_equipment_status("AC001", EquipmentStatus.ON)
        
        self._log_event("Rutina de apertura ejecutada", "automation", current_time)

    def _close_business(self, current_time: datetime.datetime):
        """Ejecuta rutina de cierre del negocio"""
        logger.info("🔒 Cerrando lavandería...")
        
        # Apagar equipos no críticos
        non_critical_equipment = [eq for eq in self.equipment.values() 
                                if not eq.is_critical and eq.can_be_controlled 
                                and eq.status not in [EquipmentStatus.WORKING]]
        
        for equipment in non_critical_equipment:
            if equipment.type in ["iluminacion", "climatizacion", "informatico"]:
                self._set_equipment_status(equipment.id, EquipmentStatus.OFF)
        
        # Mantener solo luces de emergencia y seguridad
        self._set_equipment_status("LT006", EquipmentStatus.ON)  # Emergencia
        self._set_equipment_status("LT005", EquipmentStatus.ON)  # Exteriores
        
        self.laundry_status.current_customers = 0
        self._log_event("Rutina de cierre ejecutada", "automation", current_time)

    def _simulate_customer_flow(self, current_time: datetime.datetime):
        """Simula el flujo de clientes durante el día"""
        hour = current_time.hour
        
        # Patrones de ocupación por hora (probabilidades)
        occupancy_patterns = {
            7: 0.1, 8: 0.3, 9: 0.5, 10: 0.7, 11: 0.8,
            12: 0.9, 13: 0.8, 14: 0.7, 15: 0.6, 16: 0.7,
            17: 0.8, 18: 0.9, 19: 0.8, 20: 0.6, 21: 0.4, 22: 0.2
        }
        
        base_probability = occupancy_patterns.get(hour, 0.1)
        
        # Simular llegada de clientes
        if random.random() < base_probability * 0.1:  # 10% de probabilidad por ciclo
            if self.laundry_status.current_customers < 8:  # Capacidad máxima
                self.laundry_status.current_customers += 1
                self.sensors["OS001"].value += 1
                self._trigger_motion_sensors(["MS001", "MS002", "MS004"])
                self._log_event(f"Cliente ingresó (Total: {self.laundry_status.current_customers})", "customer", current_time)
        
        # Simular salida de clientes
        if random.random() < 0.05 and self.laundry_status.current_customers > 0:
            self.laundry_status.current_customers -= 1
            self._log_event(f"Cliente salió (Total: {self.laundry_status.current_customers})", "customer", current_time)
        
        # Actualizar sensor de ocupación
        self.sensors["OS002"].value = self.laundry_status.current_customers

    def _update_sensors(self, current_time: datetime.datetime):
        """Actualiza valores de todos los sensores"""
        
        # Sensores de temperatura (varían según equipos encendidos)
        base_temp = 20 + random.uniform(-2, 2)  # Temperatura ambiente
        
        # Área de lavado - se calienta con lavadoras funcionando
        working_washers = sum(1 for eq in self.equipment.values() 
                            if eq.type == "lavadora" and eq.status == EquipmentStatus.WORKING)
        self.sensors["TS001"].value = base_temp + (working_washers * 1.5) + random.uniform(-0.5, 0.5)
        
        # Área de secado - se calienta más con secadoras
        working_dryers = sum(1 for eq in self.equipment.values() 
                           if eq.type == "secadora" and eq.status == EquipmentStatus.WORKING)
        self.sensors["TS002"].value = base_temp + (working_dryers * 3.0) + random.uniform(-0.5, 0.5)
        
        # Auto-servicio - temperatura intermedia
        self.sensors["TS003"].value = base_temp + random.uniform(-1, 1)
        
        # Sensores de humedad (aumenta con equipos funcionando)
        base_humidity = 50
        self.sensors["HS001"].value = min(90, base_humidity + (working_washers * 5) + random.uniform(-2, 2))
        self.sensors["HS002"].value = max(30, base_humidity - (working_dryers * 3) + random.uniform(-2, 2))
        self.sensors["HS003"].value = base_humidity + random.uniform(-3, 3)
        
        # Sensores de luz natural (varía según hora del día)
        hour = current_time.hour
        if 6 <= hour <= 18:
            natural_light = 500 * (1 - abs(hour - 12) / 6) + random.uniform(-50, 50)
        else:
            natural_light = 0 + random.uniform(0, 10)
        
        self.sensors["LS001"].value = max(0, natural_light)
        
        # Luz interior según iluminación artificial
        for sensor_id in ["LS002", "LS003", "LS004"]:
            base_light = 50 if natural_light > 200 else 10
            area_lights_on = sum(1 for eq in self.equipment.values() 
                               if eq.type == "iluminacion" and eq.status == EquipmentStatus.ON
                               and sensor_id[-3:] in eq.location.lower())
            self.sensors[sensor_id].value = base_light + (area_lights_on * 200) + random.uniform(-10, 10)
        
        # Sensores de consumo por circuito
        self._update_power_sensors()
        
        # Sensores de agua
        active_washers = sum(1 for eq in self.equipment.values() 
                           if eq.type == "lavadora" and eq.status == EquipmentStatus.WORKING)
        self.sensors["WS001"].value = active_washers * 15 + random.uniform(-2, 2)  # L/min por lavadora
        self.sensors["WS002"].value = 2.5 + random.uniform(-0.1, 0.1)  # Presión estable
        
        # Temperatura agua caliente
        hw_status = self.equipment["HW001"].status
        target_temp = 60 if hw_status == EquipmentStatus.ON else 25
        current_temp = self.sensors["WS003"].value
        self.sensors["WS003"].value = current_temp + (target_temp - current_temp) * 0.1
        
        # Sensores de vibración (aumenta con uso)
        for eq_id, sensor_id in [("WM001", "VS001"), ("WM002", "VS002"), ("DR001", "VS003")]:
            if self.equipment[eq_id].status == EquipmentStatus.WORKING:
                self.sensors[sensor_id].value = 0.5 + random.uniform(-0.1, 0.3)
            else:
                self.sensors[sensor_id].value = 0.1 + random.uniform(-0.05, 0.05)
        
        # Actualizar timestamps
        for sensor in self.sensors.values():
            sensor.last_reading = current_time

    def _update_power_sensors(self):
        """Actualiza sensores de consumo eléctrico por circuito"""
        
        # Circuito de lavado
        washing_power = sum(eq.power_consumption for eq in self.equipment.values() 
                          if eq.type == "lavadora" and eq.status in [EquipmentStatus.ON, EquipmentStatus.WORKING])
        self.sensors["PS001"].value = washing_power
        
        # Circuito de secado
        drying_power = sum(eq.power_consumption for eq in self.equipment.values() 
                         if eq.type == "secadora" and eq.status in [EquipmentStatus.ON, EquipmentStatus.WORKING])
        self.sensors["PS002"].value = drying_power
        
        # Circuito de iluminación
        lighting_power = sum(eq.power_consumption for eq in self.equipment.values() 
                           if eq.type == "iluminacion" and eq.status == EquipmentStatus.ON)
        self.sensors["PS003"].value = lighting_power
        
        # Circuito de climatización
        hvac_power = sum(eq.power_consumption for eq in self.equipment.values() 
                       if eq.type in ["climatizacion", "ventilacion"] and eq.status == EquipmentStatus.ON)
        self.sensors["PS004"].value = hvac_power
        
        # Consumo total
        total_power = sum(eq.power_consumption for eq in self.equipment.values() 
                        if eq.status in [EquipmentStatus.ON, EquipmentStatus.WORKING])
        self.sensors["PS005"].value = total_power

    def _smart_automation(self, current_time: datetime.datetime):
        """Sistema de automatización inteligente"""
        
        if not self.laundry_status.automation_active:
            return
        
        # Control automático de iluminación
        self._auto_lighting_control(current_time)
        
        # Control automático de ventilación
        self._auto_ventilation_control(current_time)
        
        # Control automático de climatización
        self._auto_climate_control(current_time)
        
        # Gestión inteligente de energía
        self._energy_management(current_time)

    def _auto_lighting_control(self, current_time: datetime.datetime):
        """Control automático e inteligente de iluminación"""
        
        for eq_id, equipment in self.equipment.items():
            if equipment.type != "iluminacion" or equipment.automation_mode == AutomationMode.MANUAL:
                continue
                
            should_be_on = False
            
            # Luces exteriores - según hora y luz natural
            if eq_id == "LT005":  # Luces exteriores
                if current_time.hour < 7 or current_time.hour >= 19:
                    should_be_on = True
                elif self.sensors["LS001"].value < 100:  # Día nublado
                    should_be_on = True
            
            # Luces interiores - según ocupación y luz natural
            elif eq_id in ["LT001", "LT002", "LT003", "LT004"]:
                # Durante horario de negocio
                if self.laundry_status.is_open:
                    # Verificar sensores de movimiento de la zona
                    area_motion = False
                    if "Lavado" in equipment.location:
                        area_motion = self.sensors["MS002"].value > 0
                    elif "Secado" in equipment.location:
                        area_motion = self.sensors["MS003"].value > 0
                    elif "Auto-servicio" in equipment.location:
                        area_motion = self.sensors["MS004"].value > 0 or self.laundry_status.current_customers > 0
                    elif "Oficina" in equipment.location:
                        area_motion = self.sensors["MS005"].value > 0
                    
                    # Encender si hay movimiento o poca luz natural
                    if area_motion or self.sensors["LS001"].value < 200:
                        should_be_on = True
            
            # Aplicar cambio si es necesario
            current_status = equipment.status == EquipmentStatus.ON
            if should_be_on != current_status:
                new_status = EquipmentStatus.ON if should_be_on else EquipmentStatus.OFF
                self._set_equipment_status(eq_id, new_status)
                action = "Encendió" if should_be_on else "Apagó"
                self._log_event(f"Automatización: {action} {equipment.name}", "automation", current_time)

    def _auto_ventilation_control(self, current_time: datetime.datetime):
        """Control automático de ventilación"""
        
        # Extractores de humedad
        for eq_id in ["EX001", "EX002"]:
            equipment = self.equipment[eq_id]
            if equipment.automation_mode == AutomationMode.MANUAL:
                continue
                
            # Activar si humedad > 70% o hay equipos trabajando en el área
            area_humidity = self.sensors["HS001"].value if "001" in eq_id else self.sensors["HS002"].value
            area_has_working_equipment = False
            
            if "001" in eq_id:  # Área de lavado
                area_has_working_equipment = any(eq.type == "lavadora" and eq.status == EquipmentStatus.WORKING 
                                               for eq in self.equipment.values())
            else:  # Área de secado
                area_has_working_equipment = any(eq.type == "secadora" and eq.status == EquipmentStatus.WORKING 
                                               for eq in self.equipment.values())
            
            should_be_on = area_humidity > 70 or area_has_working_equipment
            
            if (equipment.status == EquipmentStatus.ON) != should_be_on:
                new_status = EquipmentStatus.ON if should_be_on else EquipmentStatus.OFF
                self._set_equipment_status(eq_id, new_status)

    def _auto_climate_control(self, current_time: datetime.datetime):
        """Control automático de climatización"""
        
        ac = self.equipment["AC001"]
        if ac.automation_mode == AutomationMode.MANUAL:
            return
        
        # Temperatura promedio
        avg_temp = (self.sensors["TS001"].value + self.sensors["TS002"].value + self.sensors["TS003"].value) / 3
        
        # Activar AC si hace mucho calor y hay clientes, o si la temperatura es extrema
        should_be_on = False
        if self.laundry_status.is_open:
            if avg_temp > 28 or (avg_temp > 25 and self.laundry_status.current_customers > 2):
                should_be_on = True
            elif avg_temp < 16:
                should_be_on = True
        else:
            # Fuera de horario, solo si temperatura extrema
            if avg_temp > 35 or avg_temp < 10:
                should_be_on = True
        
        if (ac.status == EquipmentStatus.ON) != should_be_on:
            new_status = EquipmentStatus.ON if should_be_on else EquipmentStatus.OFF
            self._set_equipment_status("AC001", new_status)

    def _energy_management(self, current_time: datetime.datetime):
        """Gestión inteligente de energía"""
        
        total_consumption = self.sensors["PS005"].value
        
        # Modo ECO: Si consumo muy alto, apagar equipos no críticos
        if total_consumption > 15000:  # 15kW límite
            non_critical = [eq for eq in self.equipment.values() 
                          if not eq.is_critical and eq.can_be_controlled 
                          and eq.status == EquipmentStatus.ON and eq.priority <= 2]
            
            if non_critical:
                equipment_to_turn_off = sorted(non_critical, key=lambda x: x.priority)[0]
                self._set_equipment_status(equipment_to_turn_off.id, EquipmentStatus.OFF)
                self._log_event(f"Gestión energética: Apagó {equipment_to_turn_off.name} (Consumo: {total_consumption}W)", 
                              "energy_management", current_time)

    def _trigger_motion_sensors(self, sensor_ids: List[str]):
        """Activa sensores de movimiento"""
        for sensor_id in sensor_ids:
            if sensor_id in self.sensors:
                self.sensors[sensor_id].value = 1.0
                # Los sensores se resetean automáticamente después de un tiempo

    def _update_equipment_cycles(self, current_time: datetime.datetime):
        """Actualiza ciclos de equipos (lavadoras, secadoras)"""
        
        for equipment in self.equipment.values():
            if equipment.status == EquipmentStatus.WORKING and equipment.current_cycle_remaining > 0:
                equipment.current_cycle_remaining -= 2 / 60  # 2 segundos en minutos
                
                if equipment.current_cycle_remaining <= 0:
                    equipment.status = EquipmentStatus.ON
                    equipment.current_cycle_remaining = 0
                    self._log_event(f"{equipment.name} completó su ciclo", "equipment", current_time)
            
            # Simular inicio aleatorio de ciclos durante horario comercial
            if (self.laundry_status.is_open and equipment.can_be_controlled 
                and equipment.type in ["lavadora", "secadora"] 
                and equipment.status == EquipmentStatus.ON
                and random.random() < 0.005):  # 0.5% probabilidad por ciclo
                
                equipment.status = EquipmentStatus.WORKING
                equipment.current_cycle_remaining = equipment.cycle_time
                equipment.last_used = current_time
                self._log_event(f"{equipment.name} inició ciclo de {equipment.cycle_time} minutos", "equipment", current_time)

    def _calculate_total_consumption(self, current_time: datetime.datetime):
        """Calcula y actualiza el consumo total"""
        
        total = 0
        for equipment in self.equipment.values():
            if equipment.status in [EquipmentStatus.ON, EquipmentStatus.WORKING]:
                # Las lavadoras y secadoras consumen más cuando están trabajando
                if equipment.type in ["lavadora", "secadora"] and equipment.status == EquipmentStatus.WORKING:
                    total += int(equipment.power_consumption * 1.2)  # 20% más cuando trabajan
                else:
                    total += equipment.power_consumption
            elif equipment.status == EquipmentStatus.STANDBY:
                total += int(equipment.power_consumption * 0.1)  # 10% en standby
        
        self.laundry_status.total_consumption = total
        self.laundry_status.timestamp = current_time

    def _save_to_history(self, current_time: datetime.datetime):
        """Guarda datos en el histórico"""
        
        # Guardar cada 30 segundos (15 ciclos)
        if len(self.consumption_history) == 0 or (current_time - datetime.datetime.fromisoformat(self.consumption_history[-1]["timestamp"])).seconds >= 30:
            
            data_point = {
                "timestamp": current_time.isoformat(),
                "total_consumption": self.laundry_status.total_consumption,
                "is_open": self.laundry_status.is_open,
                "current_customers": self.laundry_status.current_customers,
                "equipment_status": {eq_id: eq.status.value for eq_id, eq in self.equipment.items()},
                "sensor_readings": {sensor_id: sensor.value for sensor_id, sensor in self.sensors.items()},
                "automation_active": self.laundry_status.automation_active
            }
            
            self.consumption_history.append(data_point)
            
            # Mantener solo últimas 1000 entradas
            if len(self.consumption_history) > 1000:
                self.consumption_history.pop(0)

    def _log_event(self, description: str, event_type: str, timestamp: datetime.datetime):
        """Registra un evento en el log"""
        
        event = {
            "timestamp": timestamp.isoformat(),
            "description": description,
            "type": event_type,
            "total_consumption": self.laundry_status.total_consumption
        }
        
        self.events_log.append(event)
        logger.info(f"📝 {event_type.upper()}: {description}")
        
        # Mantener solo últimos 500 eventos
        if len(self.events_log) > 500:
            self.events_log.pop(0)

    def _set_equipment_status(self, equipment_id: str, new_status: EquipmentStatus):
        """Cambia el estado de un equipo"""
        
        if equipment_id not in self.equipment:
            logger.warning(f"⚠️ Equipo no encontrado: {equipment_id}")
            return False
        
        equipment = self.equipment[equipment_id]
        
        if not equipment.can_be_controlled:
            logger.warning(f"⚠️ Equipo no controlable: {equipment.name}")
            return False
        
        old_status = equipment.status
        equipment.status = new_status
        
        logger.info(f"🔄 {equipment.name}: {old_status.value} → {new_status.value}")
        return True

    # Métodos públicos para control externo

    def control_equipment(self, equipment_id: str, action: str) -> Dict:
        """Controla un equipo específico (API externa)"""
        
        if equipment_id not in self.equipment:
            return {"success": False, "message": f"Equipo no encontrado: {equipment_id}"}
        
        equipment = self.equipment[equipment_id]
        
        if not equipment.can_be_controlled:
            return {"success": False, "message": f"Equipo no controlable: {equipment.name}"}
        
        # Mapear acciones
        action_map = {
            "turn_on": EquipmentStatus.ON,
            "turn_off": EquipmentStatus.OFF,
            "standby": EquipmentStatus.STANDBY
        }
        
        if action not in action_map:
            return {"success": False, "message": f"Acción no válida: {action}"}
        
        old_status = equipment.status
        new_status = action_map[action]
        
        success = self._set_equipment_status(equipment_id, new_status)
        
        if success:
            self._log_event(f"Control remoto: {equipment.name} {old_status.value} → {new_status.value}", 
                          "remote_control", datetime.datetime.now())
            
            return {
                "success": True,
                "message": f"{equipment.name} cambiado a {new_status.value}",
                "equipment": asdict(equipment)
            }
        else:
            return {"success": False, "message": "Error al controlar equipo"}

    def control_all_equipment(self, equipment_type: str, action: str) -> Dict:
        """Controla todos los equipos de un tipo (API externa)"""
        
        target_equipment = [eq for eq in self.equipment.values() 
                          if eq.type == equipment_type and eq.can_be_controlled]
        
        if not target_equipment:
            return {"success": False, "message": f"No hay equipos controlables del tipo: {equipment_type}"}
        
        results = []
        for equipment in target_equipment:
            result = self.control_equipment(equipment.id, action)
            results.append({"equipment_id": equipment.id, "name": equipment.name, "result": result})
        
        successful = sum(1 for r in results if r["result"]["success"])
        
        self._log_event(f"Control masivo: {successful}/{len(results)} equipos de tipo '{equipment_type}' → {action}", 
                      "mass_control", datetime.datetime.now())
        
        return {
            "success": True,
            "message": f"Controlados {successful}/{len(results)} equipos",
            "results": results
        }

    def emergency_shutdown(self) -> Dict:
        """Apagado de emergencia de equipos no críticos"""
        
        non_critical = [eq for eq in self.equipment.values() 
                       if not eq.is_critical and eq.can_be_controlled]
        
        results = []
        for equipment in non_critical:
            result = self.control_equipment(equipment.id, "turn_off")
            results.append({"equipment_id": equipment.id, "name": equipment.name, "result": result})
        
        successful = sum(1 for r in results if r["result"]["success"])
        
        self.laundry_status.emergency_mode = True
        self._log_event(f"APAGADO DE EMERGENCIA: {successful}/{len(results)} equipos apagados", 
                      "emergency", datetime.datetime.now())
        
        return {
            "success": True,
            "message": f"Apagado de emergencia: {successful}/{len(results)} equipos",
            "results": results
        }

    def get_status(self) -> Dict:
        """Obtiene el estado completo del sistema"""
        
        return {
            "timestamp": datetime.datetime.now().isoformat(),
            "laundry_status": asdict(self.laundry_status),
            "total_equipment": len(self.equipment),
            "equipment_on": sum(1 for eq in self.equipment.values() if eq.status == EquipmentStatus.ON),
            "equipment_working": sum(1 for eq in self.equipment.values() if eq.status == EquipmentStatus.WORKING),
            "total_sensors": len(self.sensors),
            "simulation_running": self.is_running
        }

    def get_equipment_list(self) -> List[Dict]:
        """Obtiene lista de todos los equipos"""
        
        return [
            {
                **asdict(equipment),
                "consumption_watts": equipment.power_consumption if equipment.status in [EquipmentStatus.ON, EquipmentStatus.WORKING] else 0
            }
            for equipment in self.equipment.values()
        ]

    def get_sensors_data(self) -> List[Dict]:
        """Obtiene datos de todos los sensores"""
        
        return [asdict(sensor) for sensor in self.sensors.values()]

    def get_consumption_history(self, hours: int = 24) -> List[Dict]:
        """Obtiene histórico de consumo"""
        
        cutoff_time = datetime.datetime.now() - datetime.timedelta(hours=hours)
        
        return [
            record for record in self.consumption_history
            if datetime.datetime.fromisoformat(record["timestamp"]) >= cutoff_time
        ]

    def get_events_log(self, limit: int = 50) -> List[Dict]:
        """Obtiene log de eventos recientes"""
        
        return self.events_log[-limit:]

    def export_data(self) -> Dict:
        """Exporta todos los datos del sistema"""
        
        return {
            "export_timestamp": datetime.datetime.now().isoformat(),
            "system_status": self.get_status(),
            "equipment": self.get_equipment_list(),
            "sensors": self.get_sensors_data(),
            "consumption_history": self.get_consumption_history(),
            "events_log": self.get_events_log(100),
            "business_hours": self.business_hours
        }


# Ejemplo de uso
if __name__ == "__main__":
    # Crear y ejecutar simulador
    simulator = LaundrySimulator()
    
    try:
        simulator.start_simulation()
        
        # Ejecutar por 60 segundos como demo
        logger.info("🎮 Ejecutando demo por 60 segundos...")
        time.sleep(60)
        
        # Mostrar estadísticas finales
        status = simulator.get_status()
        print(f"\n📊 Estado Final:")
        print(f"   Consumo Total: {status['laundry_status']['total_consumption']}W")
        print(f"   Equipos Encendidos: {status['equipment_on']}/{status['total_equipment']}")
        print(f"   Clientes Actuales: {status['laundry_status']['current_customers']}")
        
    except KeyboardInterrupt:
        logger.info("⏹️ Deteniendo simulador...")
    
    finally:
        simulator.stop_simulation()
        logger.info("✅ Simulación terminada")
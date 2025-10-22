#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script de inicio rápido para el Simulador de Lavandería IoT
Facilita la puesta en marcha del sistema completo
"""

import os
import sys
import time
import subprocess
import webbrowser
from datetime import datetime

def print_banner():
    """Muestra banner de bienvenida"""
    banner = """
    ╔═══════════════════════════════════════════════════════════╗
    ║                                                           ║
    ║           🏭 SIMULADOR DE LAVANDERÍA IoT 🏭              ║
    ║                                                           ║
    ║                 Guardián de Cierre                        ║
    ║              Gestión Energética Inteligente               ║
    ║                                                           ║
    ╚═══════════════════════════════════════════════════════════╝
    """
    print(banner)
    print(f"    🕐 Iniciado: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()

def check_requirements():
    """Verifica que las dependencias estén instaladas"""
    print("🔍 Verificando dependencias...")
    
    try:
        import flask
        import flask_cors
        print("   ✅ Flask instalado")
        print("   ✅ Flask-CORS instalado")
        return True
    except ImportError as e:
        print(f"   ❌ Dependencia faltante: {e}")
        print("   📋 Ejecute: pip install -r requirements.txt")
        return False

def check_files():
    """Verifica que los archivos necesarios existan"""
    print("📁 Verificando archivos del proyecto...")
    
    required_files = [
        'laundry_simulator.py',
        'api_server.py', 
        'requirements.txt'
    ]
    
    missing_files = []
    for file in required_files:
        if os.path.exists(file):
            print(f"   ✅ {file}")
        else:
            print(f"   ❌ {file}")
            missing_files.append(file)
    
    if missing_files:
        print(f"\n   ⚠️ Archivos faltantes: {', '.join(missing_files)}")
        return False
    
    return True

def start_simulator():
    """Inicia el simulador"""
    print("🚀 Iniciando simulador de lavandería...")
    print("   📡 Puerto: 5000")
    print("   🌐 URL: http://localhost:5000")
    print("   🔗 API: http://localhost:5000/api")
    print()
    
    try:
        # Importar y ejecutar el simulador
        from api_server import app, initialize_simulator
        
        # Inicializar simulador
        simulator = initialize_simulator()
        
        print("✅ Simulador inicializado correctamente")
        print()
        print("🎮 Panel de control disponible en:")
        print("   • Estado general: http://localhost:5000/api/status") 
        print("   • Equipos: http://localhost:5000/api/equipment")
        print("   • Sensores: http://localhost:5000/api/sensors")
        print("   • Consumo: http://localhost:5000/api/consumption")
        print()
        print("🔧 Comandos de control:")
        print("   • POST /api/control/equipment/<id>")
        print("   • POST /api/control/equipment/type/<type>")
        print("   • POST /api/control/emergency")
        print()
        
        # Instrucciones para la webapp
        print("📱 Para conectar con la WebApp:")
        print("   1. Abrir ../index.html en el navegador")
        print("   2. El sistema detectará automáticamente la conexión")
        print("   3. Aparecerá el panel de 'Control de Lavandería IoT'")
        print()
        
        print("⏹️  Presiona Ctrl+C para detener el simulador")
        print("═" * 60)
        
        # Ejecutar servidor Flask
        app.run(
            host='localhost',
            port=5000,
            debug=False,
            threaded=True
        )
        
    except KeyboardInterrupt:
        print("\n\n⏹️  Deteniendo simulador...")
        print("✅ Simulador detenido correctamente")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Error iniciando simulador: {e}")
        sys.exit(1)

def show_help():
    """Muestra información de ayuda"""
    help_text = """
    🔧 COMANDOS DISPONIBLES:
    
    python start_simulator.py          - Inicia el simulador
    python start_simulator.py --help   - Muestra esta ayuda
    python start_simulator.py --check  - Solo verifica dependencias
    python start_simulator.py --demo   - Ejecuta demo de 60 segundos
    
    📋 ARCHIVOS REQUERIDOS:
    
    • laundry_simulator.py    - Lógica principal del simulador
    • api_server.py          - Servidor REST API
    • requirements.txt       - Dependencias Python
    
    🌐 ENDPOINTS DE LA API:
    
    GET  /                              - Información general
    GET  /api/status                    - Estado del sistema
    GET  /api/equipment                 - Lista de equipos
    GET  /api/equipment/<id>            - Detalle de equipo
    POST /api/control/equipment/<id>    - Controlar equipo
    POST /api/control/emergency         - Apagado de emergencia
    GET  /api/sensors                   - Datos de sensores
    GET  /api/consumption               - Datos de consumo
    
    🔗 INTEGRACIÓN CON WEBAPP:
    
    1. Ejecutar este simulador: python start_simulator.py
    2. Abrir ../index.html en el navegador
    3. El sistema se conecta automáticamente
    4. Usar el panel de control IoT que aparece
    
    💡 EJEMPLOS DE USO:
    
    # Verificar que todo esté listo
    python start_simulator.py --check
    
    # Ejecutar demo corto
    python start_simulator.py --demo
    
    # Ejecutar servidor completo
    python start_simulator.py
    """
    print(help_text)

def run_demo():
    """Ejecuta una demostración de 60 segundos"""
    print("🎮 Ejecutando demo de 60 segundos...")
    print()
    
    try:
        from laundry_simulator import LaundrySimulator
        
        # Crear simulador
        simulator = LaundrySimulator()
        simulator.start_simulation()
        
        print("▶️  Demo iniciado...")
        print("   📊 Monitoreando consumo energético")
        print("   🤖 Automatización activa")
        print("   📡 Sensores IoT funcionando")
        print()
        
        # Ejecutar por 60 segundos
        for i in range(60):
            time.sleep(1)
            if i % 10 == 0 and i > 0:
                status = simulator.get_status()
                print(f"   🔋 {i:2d}s - Consumo: {status['laundry_status']['total_consumption']:,}W")
        
        # Mostrar estadísticas finales
        status = simulator.get_status()
        print(f"\n📊 ESTADÍSTICAS FINALES:")
        print(f"   Consumo Final: {status['laundry_status']['total_consumption']:,}W")
        print(f"   Equipos Encendidos: {status['equipment_on']}/{status['total_equipment']}")
        print(f"   Clientes Actuales: {status['laundry_status']['current_customers']}")
        print(f"   Estado: {'Abierto' if status['laundry_status']['is_open'] else 'Cerrado'}")
        
        simulator.stop_simulation()
        print("\n✅ Demo completado exitosamente")
        
    except Exception as e:
        print(f"❌ Error en demo: {e}")

def main():
    """Función principal"""
    print_banner()
    
    # Procesar argumentos
    if len(sys.argv) > 1:
        arg = sys.argv[1].lower()
        
        if arg in ['--help', '-h', 'help']:
            show_help()
            return
        elif arg in ['--check', '-c', 'check']:
            print("🔍 Modo verificación solamente\n")
            if check_requirements() and check_files():
                print("\n✅ Todos los requisitos están cumplidos")
                print("🚀 Ejecute sin argumentos para iniciar el simulador")
            else:
                print("\n❌ Algunos requisitos faltan")
                sys.exit(1)
            return
        elif arg in ['--demo', '-d', 'demo']:
            if check_requirements() and check_files():
                run_demo()
            else:
                print("❌ No se puede ejecutar demo - requisitos faltantes")
                sys.exit(1)
            return
        else:
            print(f"⚠️ Argumento desconocido: {arg}")
            print("   Use --help para ver opciones disponibles")
            return
    
    # Verificaciones previas
    if not check_requirements():
        sys.exit(1)
    
    if not check_files():
        sys.exit(1)
    
    print("✅ Todas las verificaciones pasaron")
    print()
    
    # Iniciar simulador
    start_simulator()

if __name__ == "__main__":
    main()
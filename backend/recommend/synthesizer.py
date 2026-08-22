# backend/recommend/synthesizer.py
from __future__ import annotations
from typing import Any, Dict, List, Optional
import logging

logger = logging.getLogger("bom_finder")

# --- 🌟 Real-World Classic Projects (Verified BOMs) ---
# Inspiration sources: popular Arduino Project Hub and Instructables projects.
TEMPLATES = {
    "Line Follower Robot": {
        "title": "Arduino Line Follower Bot",
        "desc_prefix": "The 'Hello World' of robotics. An autonomous car that follows a black line using IR sensors.",
        "base_cost": 45.0,
        "difficulty": 2,
        "category": "Robotics",
        "parts": [
            {"name": "Arduino Uno R3", "qty": 1, "keywords": ["Arduino Uno R3", "atmega328p board"]},
            {"name": "L298N Motor Driver", "qty": 1, "keywords": ["L298N motor driver module", "dual H-bridge"]},
            {"name": "IR Line Sensor (TCRT5000)", "qty": 2, "keywords": ["TCRT5000 IR sensor module", "line tracking sensor"]},
            {"name": "TT Gear Motors + Wheels", "qty": 2, "keywords": ["TT gear motor with wheel", "smart car robot motor"]},
            {"name": "Robot Chassis Kit (2WD)", "qty": 1, "keywords": ["2WD smart robot car chassis kit acrylic"]},
            {"name": "18650 Battery Holder (2-Slot)", "qty": 1, "keywords": ["18650 battery holder 2 slot", "3.7v battery case"]},
            {"name": "Dupont Jumper Wires", "qty": 1, "keywords": ["jumper wires male female 40pcs"]},
        ]
    },
    "Ultrasonic Radar": {
        "title": "Desktop Sonar Radar",
        "desc_prefix": "A cool visualization project that scans for objects and displays them on a screen (using Processing).",
        "base_cost": 30.0,
        "difficulty": 2,
        "category": "Visualization",
        "parts": [
            {"name": "Arduino Uno R3", "qty": 1, "keywords": ["Arduino Uno R3"]},
            {"name": "HC-SR04 Ultrasonic Sensor", "qty": 1, "keywords": ["HC-SR04 ultrasonic distance sensor"]},
            {"name": "SG90 Micro Servo", "qty": 1, "keywords": ["SG90 micro servo 9g"]},
            {"name": "Mounting Bracket (Optional)", "qty": 1, "keywords": ["HC-SR04 mounting bracket", "sensor holder"]},
            {"name": "Mini Breadboard", "qty": 1, "keywords": ["mini breadboard 400 points"]},
            {"name": "Jumper Wires", "qty": 1, "keywords": ["jumper wires male male"]},
        ]
    },
    "Smart Plant Waterer": {
        "title": "Automatic Plant Irrigation",
        "desc_prefix": "Never kill your plants again. This system monitors soil moisture and waters automatically.",
        "base_cost": 35.0,
        "difficulty": 1,
        "category": "Home Automation",
        "parts": [
            {"name": "Arduino Nano V3", "qty": 1, "keywords": ["Arduino Nano V3", "nano microcontroller"]},
            {"name": "Capacitive Soil Sensor", "qty": 1, "keywords": ["capacitive soil moisture sensor v1.2", "corrosion resistant"]},
            {"name": "5V Relay Module", "qty": 1, "keywords": ["1 channel 5v relay module", "arduino relay"]},
            {"name": "Mini Water Pump (5V)", "qty": 1, "keywords": ["mini submersible water pump 5v", "usb water pump"]},
            {"name": "Vinyl Tubing (1M)", "qty": 1, "keywords": ["clear vinyl tubing 6mm", "aquarium air line"]},
            {"name": "Power Bank / USB Cable", "qty": 1, "keywords": ["usb power cable DIY", "battery box"]},
        ]
    },
    "Weather Station": {
        "title": "WiFi Weather Logger",
        "desc_prefix": "A compact IoT station that logs temperature, humidity, and pressure to the cloud.",
        "base_cost": 25.0,
        "difficulty": 2,
        "category": "IoT",
        "parts": [
            {"name": "ESP8266 NodeMCU", "qty": 1, "keywords": ["NodeMCU V3 ESP8266", "Lolin wifi board"]},
            {"name": "BME280 Sensor", "qty": 1, "keywords": ["BME280 sensor I2C", "bosch temperature humidity pressure"]},
            {"name": "0.96\" OLED Display", "qty": 1, "keywords": ["0.96 inch OLED display I2C", "ssd1306 white"]},
            {"name": "Breadboard & Wires", "qty": 1, "keywords": ["breadboard kit jumper wires"]},
            {"name": "Micro USB Cable", "qty": 1, "keywords": ["micro usb data cable"]},
        ]
    },
    "Surveillance Bot": {
        "title": "ESP32-CAM WiFi Robot",
        "desc_prefix": "A remote-controlled spy robot with live video streaming capabilities.",
        "base_cost": 55.0,
        "difficulty": 3,
        "category": "IoT Robotics",
        "parts": [
            {"name": "ESP32-CAM Module", "qty": 1, "keywords": ["ESP32-CAM MB module", "OV2640 camera board"]},
            {"name": "L298N Motor Driver", "qty": 1, "keywords": ["L298N motor driver"]},
            {"name": "Robot Chassis Kit (4WD)", "qty": 1, "keywords": ["4WD robot car chassis kit"]},
            {"name": "18650 Batteries (x2)", "qty": 1, "keywords": ["18650 battery 3.7v"]},
            {"name": "FTDI Programmer", "qty": 1, "keywords": ["FTDI adapter USB to TTL", "serial downloader"]},
            {"name": "Pan/Tilt Servo Bracket", "qty": 1, "keywords": ["camera pan tilt bracket servo"]},
        ]
    }
}

# Default fallback.
DEFAULT_TEMPLATE = {
    "title": "Starter Kit",
    "desc_prefix": "Basic prototyping essentials.",
    "base_cost": 30.0,
    "difficulty": 1,
    "category": "General",
    "parts": [
        {"name": "Arduino Uno R3", "qty": 1, "keywords": ["Arduino Uno R3"]},
        {"name": "Breadboard", "qty": 1, "keywords": ["solderless breadboard"]},
        {"name": "Jumper Wires", "qty": 1, "keywords": ["dupont wires"]},
        {"name": "LED Pack", "qty": 1, "keywords": ["5mm LED kit"]}
    ]
}

def synthesize_project(
    *,
    tags: List[str],
    budget_usd: Optional[float] = None,
    skill_level: str = "intermediate",
) -> Dict[str, Any]:

    selected_template = None
    # Match a small set of common keywords.
    main_tag = tags[0].lower() if tags else "unknown"

    # Match an exact template key first.
    for key in TEMPLATES.keys():
        if key.lower() in main_tag or main_tag in key.lower():
            selected_template = TEMPLATES[key]
            break

    # Then match keywords inside template names, such as "robot".
    if not selected_template:
        if "robot" in main_tag or "car" in main_tag: selected_template = TEMPLATES["Line Follower Robot"]
        elif "plant" in main_tag or "water" in main_tag: selected_template = TEMPLATES["Smart Plant Waterer"]
        elif "weather" in main_tag: selected_template = TEMPLATES["Weather Station"]
        elif "camera" in main_tag or "video" in main_tag: selected_template = TEMPLATES["Surveillance Bot"]
        elif "radar" in main_tag or "sonar" in main_tag: selected_template = TEMPLATES["Ultrasonic Radar"]

    if not selected_template:
        selected_template = DEFAULT_TEMPLATE

    return {
        "project": {
            "title": selected_template["title"],
            "description": f"{selected_template['desc_prefix']} (Classic Project)",
            "category": [selected_template["category"]],
            "estimated_cost_usd": selected_template["base_cost"],
            "difficulty_stars": selected_template["difficulty"]
        },
        "bom": list(selected_template["parts"])
    }

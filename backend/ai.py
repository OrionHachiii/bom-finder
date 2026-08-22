# backend/ai.py
from __future__ import annotations
import os
import random
import json
import logging
from typing import List, Dict, Any, Optional
import google.generativeai as genai
from dotenv import load_dotenv

# Import the centralized Gemini configuration.
from .settings import GEMINI_API_KEY

# Load local environment variables when available.
load_dotenv()

logger = logging.getLogger("bom_finder.ai")

# Configure Gemini only when a key was supplied.
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# --- Brainstorm tag pools ---
TAG_POOLS = {
    "domains": [
        "Smart Home", "Wearable", "Robotics", "Security", "Agriculture",
        "Healthcare", "Toy", "Education", "Pet Care"
    ],
    "features": [
        "Face Tracking", "Gesture Control", "Voice Control", "Obstacle Avoidance",
        "Line Following", "Color Sorting", "Distance Measurement", "Remote Control",
        "GPS Tracking", "Night Vision", "Self-Balancing"
    ],
    "hardware": [
        "ESP32", "Raspberry Pi Pico", "Arduino Uno", "STM32", "Active Buzzer",
        "1.3 OLED Screen", "Ultrasonic Sensor", "Servo Motor", "Relay Module",
        "NeoPixel LED", "Camera Module", "GPS Module", "LoRa Module"
    ]
}

def generate_random_ideas(count: int = 18) -> List[str]:
    """Return a balanced mix of MindCloud inspiration tags."""
    ideas = set()
    # Seed the result with tags from every category.
    ideas.update(random.sample(TAG_POOLS["domains"], 3))
    ideas.update(random.sample(TAG_POOLS["hardware"], 5))
    ideas.update(random.sample(TAG_POOLS["features"], 4))

    # Fill the remaining slots from the combined pool.
    all_tags = TAG_POOLS["domains"] + TAG_POOLS["features"] + TAG_POOLS["hardware"]
    while len(ideas) < count:
        ideas.add(random.choice(all_tags))
    return list(ideas)

# --- Local simulation fallback ---
MOCK_POOL = {
    "brains": [
        {"name": "ESP32-WROOM-32", "keywords": ["ESP32 dev board"]},
        {"name": "Arduino Nano V3", "keywords": ["Arduino Nano"]},
        {"name": "Raspberry Pi Pico W", "keywords": ["Raspberry Pi Pico W"]},
    ],
    "motion": [
        {"name": "L298N Motor Driver", "keywords": ["L298N driver"]},
        {"name": "N20 Micro Gear Motor", "keywords": ["N20 6V motor"]},
        {"name": "SG90 Micro Servo", "keywords": ["SG90 servo"]},
    ],
    "sensors": [
        {"name": "DHT22 Temp/Humid", "keywords": ["DHT22 sensor"]},
        {"name": "HC-SR04 Ultrasonic", "keywords": ["HC-SR04 ultrasonic"]},
        {"name": "PIR Motion Sensor", "keywords": ["HC-SR501 PIR"]},
    ],
    "visuals": [
        {"name": "0.96 OLED Display", "keywords": ["0.96 OLED i2c"]},
        {"name": "WS2812B LED Strip", "keywords": ["WS2812B 5V"]},
    ]
}

def mock_assemble_project(tags: List[str], budget: float, skill: str) -> Dict[str, Any]:
    """Assemble a deterministic demo BOM from tag keywords."""
    logger.info(f"🧩 Simulation Assembly for tags: {tags}")

    parts = []
    # Match a small set of common keywords.
    tag_str = " ".join(tags).lower()

    # Select a controller; ESP32 is the default.
    mcu = MOCK_POOL["brains"][0]
    if "arduino" in tag_str: mcu = MOCK_POOL["brains"][1]
    elif "pico" in tag_str: mcu = MOCK_POOL["brains"][2]
    parts.append({"name": mcu["name"], "qty": 1, "keywords": mcu["keywords"]})

    # Add accessories that fit the selected concept.
    if "robot" in tag_str or "car" in tag_str:
        parts.append({"name": "L298N Driver", "qty": 1, "keywords": ["L298N driver"]})
        parts.append({"name": "TT Motors", "qty": 2, "keywords": ["TT gear motor"]})
    if "display" in tag_str or "screen" in tag_str:
        parts.append({"name": "OLED Display", "qty": 1, "keywords": ["0.96 OLED"]})

    # Ensure the demo always contains a useful minimum BOM.
    if len(parts) < 3:
        parts.append({"name": "Jumper Wires", "qty": 1, "keywords": ["dupont wires"]})

    return {
        "project": {
            "title": f"Custom {' '.join(tags[:2])} Project",
            "description": f"A custom system combining {', '.join(tags)}. (AI Offline)",
            "category": ["Generative"],
            "estimated_cost_usd": 50.0,
            "difficulty_stars": 3
        },
        "bom": parts
    }

# --- Core AI engine ---
async def _call_gemini_core(system_instruction: str, fallback_func: callable) -> Dict[str, Any]:
    """
    Select an available Gemini model, request a BOM, and parse its JSON.
    """
    if not GEMINI_API_KEY:
        logger.warning("⚠️ No API Key. Using fallback.")
        return fallback_func()

    try:
        # Prefer a Flash model, then a Pro model, then the first available model.
        available_models = []
        # genai.list_models returns an iterator.
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                available_models.append(m.name)

        # Prefer Flash for lower-latency demo responses.
        model_name = next((m for m in available_models if 'flash' in m), None)
        if not model_name:
             model_name = next((m for m in available_models if 'pro' in m), None)
        if not model_name and available_models:
             model_name = available_models[0]

        if not model_name:
            # Use a known fallback when model discovery returns nothing.
            model_name = "gemini-1.5-flash"

        logger.info(f"🧠 AI Active. Using model: {model_name}")
        model = genai.GenerativeModel(model_name)

        response = model.generate_content(system_instruction)
        text = response.text.replace("```json", "").replace("```", "").strip()

        # Parse the model's JSON response.
        try:
            result = json.loads(text)
        except json.JSONDecodeError:
            # Recover a JSON object when the response contains extra text.
            start = text.find('{')
            end = text.rfind('}') + 1
            if start != -1 and end != -1:
                result = json.loads(text[start:end])
            else:
                raise ValueError("Invalid JSON structure")

        logger.info(f"✅ AI Success: {result.get('project', {}).get('title')}")
        return result

    except Exception as e:
        logger.error(f"❌ AI Error: {e}. Switching to Simulation Mode.")
        return fallback_func()

# --- Tag-based generation ---
async def generate_ai_from_tags(tags: List[str], budget: float, skill: str) -> Dict[str, Any]:
    """Generate a project from MindCloud tags."""
    prompt = (
        f"You are a hardware architect. The user has selected these components/features: {json.dumps(tags)}. "
        f"Constraints: Budget ${budget}, Skill: {skill}. "
        f"Task: Create a cohesive hardware project that uses these elements LOGICALLY. "
        f"If a microcontroller is missing (like ESP32/Arduino), you MUST add one to the BOM. "
        f"Generate a BOM JSON with 'project' (title, description, estimated_cost_usd, difficulty_stars) "
        f"and 'bom' (list of parts with name, qty, keywords). "
        f"Return JSON only. No markdown."
    )
    return await _call_gemini_core(prompt, lambda: mock_assemble_project(tags, budget, skill))

# --- Prompt-based generation ---
async def generate_ai_project(prompt: str, budget: float, skill: str) -> Dict[str, Any]:
    """Generate a project from a free-form description."""
    sys_prompt = (
        f"You are a hardware architect. User wants: '{prompt}'. Budget: ${budget}. Skill: {skill}. "
        f"Generate a BOM JSON with 'project' (title, description, estimated_cost_usd, difficulty_stars) "
        f"and 'bom' (list of parts with name, qty, keywords). "
        f"Return JSON only. No markdown."
    )
    return await _call_gemini_core(sys_prompt, lambda: mock_assemble_project([prompt], budget, skill))

def validate_budget_logic(tags: List[str], budget: float, skill: str) -> Dict[str, Any]:
    return {"valid": True, "reason": "OK", "min_cost": 0}

# --- Unified adapter used by main.py ---
async def generate_bom(
    tags: Optional[List[str]] = None,
    custom_prompt: Optional[str] = None,
    budget: float = 100.0,
    skill: str = "intermediate"
) -> Dict[str, Any]:
    """
    Select tag-based or prompt-based generation from the supplied arguments.
    """
    if custom_prompt and custom_prompt.strip():
        return await generate_ai_project(custom_prompt, budget, skill)
    elif tags and len(tags) > 0:
        return await generate_ai_from_tags(tags, budget, skill)
    else:
        # Generate a generic concept when no input is supplied.
        return await generate_ai_project("A cool creative hardware project", budget, skill)

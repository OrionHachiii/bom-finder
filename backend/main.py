# backend/main.py
import os
import logging
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Local application modules.
from .settings import LOG_LEVEL, CORS_ORIGINS, DB_PATH
from .db import init_db, insert_offers, query_offers, save_project, get_user_projects, delete_project
from .ai import generate_bom
from .crawler import crawl_queries_async, score_offers

# Logging configuration.
logging.basicConfig(level=LOG_LEVEL)
logger = logging.getLogger("bom_finder")

app = FastAPI(title="BOM Finder API")

# CORS configuration.
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the database when the application starts.
@app.on_event("startup")
def on_startup():
    init_db()

# --- Pydantic Models ---
class SynthesizeRequest(BaseModel):
    tags: Optional[List[str]] = None
    custom_prompt: Optional[str] = None
    budget_usd: float = 100.0
    skill_level: str = "intermediate"

class CrawlRequest(BaseModel):
    project_key: str
    parts: List[Dict[str, Any]]  # [{"name": "Arduino", "keywords": ["Arduino Uno"]}]
    max_per_part: int = 3

class SaveProjectRequest(BaseModel):
    user_email: str
    data: Dict[str, Any]

# --- API Routes ---

@app.get("/")
def read_root():
    return {"status": "ok", "message": "BOM Finder Backend is running."}

@app.post("/synthesize")
async def synthesize_bom(req: SynthesizeRequest):
    """
    Generate a bill of materials with Gemini or the local fallback.
    """
    try:
        result = await generate_bom(
            tags=req.tags,
            custom_prompt=req.custom_prompt,
            budget=req.budget_usd,
            skill=req.skill_level
        )
        return result
    except Exception as e:
        logger.error(f"Synthesis failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/crawl")
async def crawl_endpoint(req: CrawlRequest):
    """
    Supplier lookup entry point:
    1. Check the database cache.
    2. Query the configured provider for missing items.
    3. Fall back to demo data when the provider blocks the request.
    4. Persist and return the results.
    """
    all_offers = []

    # For demo speed, query the first keyword for up to four parts.
    targets = []
    for p in req.parts[:4]:
        kw = p.get("keywords", [])
        if kw:
            targets.append((p["name"], kw[0]))

    # Use cached offers when at least one result is available.
    cache_hits = []
    missed_queries = []

    for part_name, query in targets:
        cached = query_offers(query, limit=req.max_per_part)
        if cached:
            for c in cached: c["part_name"] = part_name  # Restore the grouping field.
            cache_hits.extend(cached)
        else:
            missed_queries.append(query)

    all_offers.extend(cache_hits)

    # Query the provider for keywords that missed the cache.
    if missed_queries:
        logger.info(f"Starting crawl for {len(missed_queries)} parts...")
        crawled_raw = await crawl_queries_async(missed_queries, per_query=req.max_per_part)

        # Normalize and score the provider results.
        scored = score_offers(crawled_raw)

        # Prepare normalized rows for storage.
        db_rows = []
        for item in scored:
            # Map each result back to its display group using the original query.
            p_name = "Unknown"
            for name, q in targets:
                if item.get("query") == q:
                    p_name = name
                    break

            item["part_name"] = p_name
            db_rows.append(item)
            all_offers.append(item)

        # Persist the normalized results.
        if db_rows:
            # insert_offers is synchronous and intentionally small for this demo.
            try:
                insert_offers(db_rows)
            except Exception as e:
                logger.error(f"DB Insert failed: {e}")

    return {"offers": all_offers}

@app.get("/projects")
def get_projects(user_email: str):
    return get_user_projects(user_email)

@app.post("/projects")
def save_user_project(req: SaveProjectRequest):
    save_project(req.user_email, req.data)
    return {"status": "saved"}

@app.delete("/projects/{project_id}")
def delete_user_project(project_id: int):
    delete_project(project_id)
    return {"status": "deleted"}

@app.get("/ideas")
def get_ideas(count: int = 20):
    # Return randomized hardware tags for the brainstorming interface.
    import random
    pool = [
        "ESP32", "Arduino Uno", "Raspberry Pi", "STM32",
        "Ultrasonic Sensor", "OLED Display", "Servo Motor", "Stepper Motor",
        "L298N Driver", "Relay Module", "Soil Moisture", "DHT22",
        "GPS Module", "LoRa", "Camera Module", "Neopixel LED",
        "LiPo Battery", "Solar Panel", "Buzzer", "Microphone",
        "Gyroscope", "Accelerometer", "RFID Reader", "Fingerprint Sensor"
    ]
    random.shuffle(pool)
    return [{"tag": t} for t in pool[:count]]

# Development-only database reset route.
@app.delete("/database")
def reset_database():
    """
    Delete and recreate the local database without restarting the server.
    """
    try:
        # Remove the primary database file.
        if os.path.exists(DB_PATH):
            os.remove(DB_PATH)

        # Remove SQLite WAL and SHM files when present.
        if os.path.exists(DB_PATH + "-shm"):
            os.remove(DB_PATH + "-shm")
        if os.path.exists(DB_PATH + "-wal"):
            os.remove(DB_PATH + "-wal")

        # Recreate the schema.
        init_db()

        return {"status": "success", "message": "Database reset successfully. Clean slate!"}
    except Exception as e:
        logger.error(f"Reset DB failed: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to reset DB: {str(e)}")

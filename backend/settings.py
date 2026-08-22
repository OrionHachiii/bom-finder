# backend/settings.py
from __future__ import annotations
import os
from typing import List, Tuple
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

def _get_env(name: str, default: str) -> str:
    v = os.getenv(name)
    return v if v is not None and v != "" else default

def _get_int(name: str, default: int) -> int:
    try:
        return int(_get_env(name, str(default)))
    except Exception:
        return default

def _get_float(name: str, default: float) -> float:
    try:
        return float(_get_env(name, str(default)))
    except Exception:
        return default

def _csv_to_list(name: str, default: str) -> List[str]:
    raw = _get_env(name, default)
    return [x.strip() for x in raw.split(",") if x.strip()]

# --- 1. Base Paths & Database ---
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = _get_env("DB_PATH", str(BASE_DIR / "offers.db"))

# --- 2. AI Configuration ---
GEMINI_API_KEY = _get_env("GEMINI_API_KEY", "")

# --- 3. Logging ---
LOG_LEVEL: str = _get_env("LOG_LEVEL", "INFO")

# --- 4. CORS ---
DEFAULT_CORS = "http://127.0.0.1:3000,http://localhost:3000"
CORS_ORIGINS: List[str] = _csv_to_list("CORS_ORIGINS", DEFAULT_CORS)

# --- 5. Crawler Configuration ---
# HTTP requests are lightweight enough for moderate demo concurrency.
CRAWLER_CONCURRENCY: int = _get_int("CRAWLER_CONCURRENCY", 6)
HTTP_TIMEOUT_SECONDS: float = _get_float("HTTP_TIMEOUT_SECONDS", 15.0)
HTTP_RETRIES: int = _get_int("HTTP_RETRIES", 2)

# --- 6. Scoring Weights ---
SCORE_W_PRICE: float = _get_float("SCORE_W_PRICE", 0.6)
SCORE_W_RATING: float = _get_float("SCORE_W_RATING", 0.3)
SCORE_W_STOCK: float = _get_float("SCORE_W_STOCK", 0.1)
PRICE_CAP_USD: float = _get_float("PRICE_CAP_USD", 500.0)

def scoring_weights() -> Tuple[float, float, float]:
    p, r, s = SCORE_W_PRICE, SCORE_W_RATING, SCORE_W_STOCK
    total = max(p + r + s, 1e-9)
    return (p / total, r / total, s / total)

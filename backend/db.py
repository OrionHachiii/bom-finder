# backend/db.py
import sqlite3
import logging
import json
import time
from typing import List, Dict, Any
from datetime import datetime

# Import the centralized database path.
from .settings import DB_PATH

logger = logging.getLogger("bom_finder.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn

def init_db():
    """Initialize the DB tables if they don't exist."""
    conn = get_connection()
    try:
        # 1. Offers Table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS offers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                part_name TEXT,
                source TEXT,
                title TEXT,
                url TEXT,
                unit_price_usd REAL,
                shipping_usd REAL,
                rating REAL,
                stock INTEGER,
                brand TEXT,
                image_url TEXT,
                score REAL,
                score_explanation TEXT,
                ts INTEGER,
                UNIQUE(url)
            );
        """)

        # 2. Projects Table
        conn.execute("""
            CREATE TABLE IF NOT EXISTS projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT,
                project_json TEXT,
                created_at INTEGER
            );
        """)

        conn.commit()
        logger.info(f"Database initialized at {DB_PATH}")
    finally:
        conn.close()

# -------------------------------------------------------------------------
# Offers CRUD
# -------------------------------------------------------------------------

def insert_offers(rows: List[Dict[str, Any]]):
    if not rows:
        return

    conn = get_connection()
    sql = """
    INSERT OR IGNORE INTO offers
    (part_name, source, title, url, unit_price_usd, shipping_usd, rating, stock, brand, image_url, score, score_explanation, ts)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """

    params_list = []
    for r in rows:
        params_list.append((
            r.get("part_name"),
            r.get("source"),
            r.get("title"),
            r.get("url"),
            r.get("unit_price_usd"),
            r.get("shipping_usd"),
            r.get("rating"),
            r.get("stock"),
            r.get("brand"),
            r.get("image_url"),
            r.get("score"),
            r.get("score_explanation"),
            r.get("ts")
        ))

    try:
        conn.executemany(sql, params_list)
        conn.commit()
        logger.info(f"Inserted {len(rows)} offers into DB.")
    except Exception as e:
        logger.error(f"Failed to insert offers: {e}")
    finally:
        conn.close()

# Keep this public name aligned with the API layer.
def query_offers(part_name: str, limit: int = 20) -> List[Dict[str, Any]]:
    """Get cached offers for a part, sorted by score DESC."""
    conn = get_connection()
    try:
        cur = conn.execute("""
            SELECT * FROM offers
            WHERE part_name = ?
            ORDER BY score DESC
            LIMIT ?
        """, (part_name, limit))
        return [dict(row) for row in cur.fetchall()]
    finally:
        conn.close()

# -------------------------------------------------------------------------
# Projects CRUD
# -------------------------------------------------------------------------

def save_project(user_email: str, project_data: Dict[str, Any]):
    conn = get_connection()
    try:
        conn.execute("""
            INSERT INTO projects (user_email, project_json, created_at)
            VALUES (?, ?, ?)
        """, (user_email, json.dumps(project_data), int(time.time())))
        conn.commit()
    finally:
        conn.close()

def get_user_projects(user_email: str) -> List[Dict[str, Any]]:
    conn = get_connection()
    try:
        cur = conn.execute("""
            SELECT id, project_json, created_at FROM projects
            WHERE user_email = ?
            ORDER BY created_at DESC
        """, (user_email,))

        results = []
        for row in cur.fetchall():
            data = json.loads(row["project_json"])
            dt_str = datetime.fromtimestamp(row["created_at"]).strftime('%Y-%m-%d %H:%M')
            results.append({
                "id": row["id"],
                "project": data.get("project", {}),
                "savedAt": dt_str,
                "full_data": data
            })
        return results
    finally:
        conn.close()

def delete_project(project_id: int):
    conn = get_connection()
    try:
        conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        conn.commit()
    finally:
        conn.close()

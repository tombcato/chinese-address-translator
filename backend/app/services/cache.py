import sqlite3
import json
import os
from hashlib import md5

CACHE_DB = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "translation_cache.db")

def init_cache():
    """Initialize the cache database."""
    os.makedirs(os.path.dirname(CACHE_DB), exist_ok=True)
    conn = sqlite3.connect(CACHE_DB)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS translations (
            key TEXT PRIMARY KEY,
            result TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

def get_cache_key(address: str, use_abbreviation: bool) -> str:
    """Generate a unique key for the address and settings."""
    content = f"{address.strip()}_{use_abbreviation}"
    return md5(content.encode()).hexdigest()

def get_cached_translation(address: str, use_abbreviation: bool) -> dict | None:
    """Retrieve cached translation if available."""
    if not os.path.exists(CACHE_DB):
        init_cache()
        return None
        
    key = get_cache_key(address, use_abbreviation)
    conn = sqlite3.connect(CACHE_DB)
    cursor = conn.cursor()
    cursor.execute("SELECT result FROM translations WHERE key = ?", (key,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return json.loads(row[0])
    return None

def set_cached_translation(address: str, use_abbreviation: bool, result: dict):
    """Store translation result in cache."""
    if not os.path.exists(CACHE_DB):
        init_cache()
        
    key = get_cache_key(address, use_abbreviation)
    conn = sqlite3.connect(CACHE_DB)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT OR REPLACE INTO translations (key, result) VALUES (?, ?)",
        (key, json.dumps(result))
    )
    conn.commit()
    conn.close()

# Initialize on import
init_cache()

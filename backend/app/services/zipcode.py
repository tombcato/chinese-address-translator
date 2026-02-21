import json
import os
from functools import lru_cache

DATA_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "china_zip_adcode.json")

@lru_cache()
def get_zipcode_mapping():
    """Load the adcode to zipcode mapping from the data file."""
    if not os.path.exists(DATA_FILE):
        return {}
    
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            return {item["code"]: item["zipCode"] for item in data if "code" in item and "zipCode" in item}
    except Exception as e:
        print(f"Error loading zipcode data: {e}")
        return {}

def get_zipcode_by_adcode(adcode: str) -> str:
    """Get the zipcode for a given adcode."""
    if not adcode:
        return ""
    
    # Standardize adcode (AMap might return more than 6 digits, but mapping uses 6)
    clean_code = str(adcode)[:6]
    mapping = get_zipcode_mapping()
    return mapping.get(clean_code, "")

import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..config import get_settings
from ..services.llm import translate_address
from ..services.amap import geocode
from ..services.zipcode import get_zipcode_by_adcode
from ..services.cache import get_cached_translation, set_cached_translation

router = APIRouter()


class TranslateRequest(BaseModel):
    address: str
    useAbbreviation: bool = False


class TranslateResponse(BaseModel):
    fullAddress: str
    addressLine1: str
    addressLine2: str
    district: str = ""
    city: str
    state: str
    postalCode: str
    country: str
 

class SplitRequest(BaseModel):
    address: str

class SplitResponse(BaseModel):
    prov: str = ""
    city: str = ""
    district: str = ""
    devzone: str = ""
    town: str = ""
    community: str = ""
    road: str = ""
    roadno: str = ""
    subroad: str = ""
    subroadno: str = ""
    poi: str = ""
    houseno: str = ""
    cellno: str = ""
    floorno: str = ""
    roomno: str = ""
    person: str = ""
    assist: str = ""
    redundant: str = ""
    otherinfo: str = ""


import jionlp as jio
import json

def _preprocess_address(address: str) -> str:
    """
    Use jionlp to split address if it's not a JSON string.
    Returns a JSON string with structured info or the original address.
    """
    if address.strip().startswith("{"):
        return address

    try:
        print(f"DEBUG - Jionlp Processing: {address}")
        jio_result = jio.parse_location(address, town_village=True, change2new=False)
        
        clean_result = {
            "state": jio_result.get("province", ""),
            "city": jio_result.get("city", ""),
            "district": jio_result.get("county", ""),
            "subdistrict": jio_result.get("town", ""),
            "detail": jio_result.get("detail", "")
        }
        
        # Remove town string from detail if it exists
        if clean_result["subdistrict"] and clean_result["detail"].startswith(clean_result["subdistrict"]):
            clean_result["detail"] = clean_result["detail"][len(clean_result["subdistrict"]):]
        
        processed = json.dumps(clean_result, ensure_ascii=False)
        print(f"DEBUG - Jionlp Result: {processed}")
        return processed
        
    except Exception as e:
        print(f"WARN - Jionlp processing failed: {e}")
        return address


@router.post("/translate", response_model=TranslateResponse)
async def translate(request: TranslateRequest):
    """Translate Chinese address to English."""
    print(f"DEBUG - /translate Request: {request.model_dump()}")
    if not request.address.strip():
        raise HTTPException(status_code=400, detail="Address cannot be empty")
    
    settings = get_settings()
    
    # 1. Check Cache
    if settings.cache_enabled:
        cached = get_cached_translation(request.address, request.useAbbreviation)
        if cached:
            print("DEBUG - Cache Hit")
            return TranslateResponse(**cached)
    
    try:
        # Pre-process address with jionlp
        processed_address = _preprocess_address(request.address)
        
        # Concurrently get adcode from AMap and LLM translation
        amap_data, result = await asyncio.gather(
            geocode(request.address),
            translate_address(processed_address, request.useAbbreviation)
        )
        
        amap_postal_code = ""
        if amap_data and "adcode" in amap_data:
            amap_postal_code = get_zipcode_by_adcode(amap_data["adcode"])
        
        # Merge: Prioritize AMap postal code if LLM returns empty
        if not result.get("postalCode") and amap_postal_code:
            result["postalCode"] = amap_postal_code
            
        # Reconstruct fullAddress to ensure consistency
        # If city and state are the same (e.g. Beijing, Shanghai), only keep one
        city = result.get("city", "")
        state = result.get("state", "")
        
        region_part = [city]
        if city != state:
            region_part.append(state)
            
        address_parts = [
            result.get("addressLine2"),
            result.get("addressLine1"),
            *region_part,
            result.get("postalCode"),
            result.get("country")
        ]
        # Filter empty strings and join with comma
        result["fullAddress"] = ", ".join([str(p).strip() for p in address_parts if p and str(p).strip()])
            
        # 2. Save to Cache ONLY if result is valid (has postal code)
        if settings.cache_enabled and result.get("postalCode"):
            set_cached_translation(request.address, request.useAbbreviation, result)
            
        return TranslateResponse(**result)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# @router.post("/split", response_model=SplitResponse)
# async def split(request: SplitRequest):
#     """Split Chinese address into components."""
#     print(f"DEBUG - /split Request: {request.model_dump()}")
#     if not request.address.strip():
#         raise HTTPException(status_code=400, detail="Address cannot be empty")
    
#     try:
#         result = await split_address(request.address)
#         return SplitResponse(**result)
#     except Exception as e:
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(status_code=500, detail=str(e))

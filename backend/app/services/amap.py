import httpx
from ..config import get_settings

settings = get_settings()

GEOCODE_URL = "https://restapi.amap.com/v3/geocode/geo"
REGEOCODE_URL = "https://restapi.amap.com/v3/geocode/regeo"


async def geocode(address: str) -> dict | None:
    """
    Forward geocoding: address -> coordinates.
    Returns dict with lng, lat, formatted_address, postal_code or None if failed.
    """
    async with httpx.AsyncClient() as client:
        response = await client.get(
            GEOCODE_URL,
            params={
                "key": settings.amap_api_key,
                "address": address,
                "output": "json",
            },
            timeout=10.0,
        )
        data = response.json()
        
        if data.get("status") == "1" and data.get("geocodes"):
            geo = data["geocodes"][0]
            location = geo.get("location", "").split(",")
            if len(location) == 2:
                return {
                    "lng": float(location[0]),
                    "lat": float(location[1]),
                    "formattedAddress": geo.get("formatted_address", ""),
                    "adcode": geo.get("adcode", "")[:6] if geo.get("adcode") else "",
                }
    return None


async def reverse_geocode(lng: float, lat: float) -> dict | None:
    """
    Reverse geocoding: coordinates -> address.
    Returns dict with formatted_address, adcode or None if failed.
    """
    async with httpx.AsyncClient() as client:
        response = await client.get(
            REGEOCODE_URL,
            params={
                "key": settings.amap_api_key,
                "location": f"{lng},{lat}",
                "output": "json",
            },
            timeout=10.0,
        )
        data = response.json()
        
        if data.get("status") == "1" and data.get("regeocode"):
            regeo = data["regeocode"]
            address_component = regeo.get("addressComponent", {})
            return {
                "formattedAddress": regeo.get("formatted_address", ""),
                "adcode": address_component.get("adcode", "")[:6] if address_component.get("adcode") else "",
            }
    return None

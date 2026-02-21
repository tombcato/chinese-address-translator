from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from ..services.amap import geocode, reverse_geocode
from ..services.zipcode import get_zipcode_by_adcode

router = APIRouter()


class GeocodeRequest(BaseModel):
    address: str


class ReverseGeocodeRequest(BaseModel):
    lng: float
    lat: float


class GeocodeResponse(BaseModel):
    lng: float
    lat: float
    formattedAddress: str
    postalCode: str


class ReverseGeocodeResponse(BaseModel):
    formattedAddress: str
    postalCode: str


@router.post("/geocode", response_model=GeocodeResponse)
async def geocode_address(request: GeocodeRequest):
    """Forward geocoding: address -> coordinates."""
    if not request.address.strip():
        raise HTTPException(status_code=400, detail="Address cannot be empty")
    
    result = await geocode(request.address)
    if result is None:
        raise HTTPException(status_code=404, detail="Address not found")
    
    # Map adcode to postalCode
    adcode = result.pop("adcode", "")
    result["postalCode"] = get_zipcode_by_adcode(adcode)
    
    return GeocodeResponse(**result)


@router.post("/reverse-geocode", response_model=ReverseGeocodeResponse)
async def reverse_geocode_address(request: ReverseGeocodeRequest):
    """Reverse geocoding: coordinates -> address."""
    result = await reverse_geocode(request.lng, request.lat)
    if result is None:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Map adcode to postalCode
    adcode = result.pop("adcode", "")
    result["postalCode"] = get_zipcode_by_adcode(adcode)
    
    return ReverseGeocodeResponse(**result)

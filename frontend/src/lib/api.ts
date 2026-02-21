const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export interface TranslateRequest {
    address: string;
    useAbbreviation: boolean;
}

export interface TranslateResponse {
    fullAddress: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface GeocodeRequest {
    address: string;
}

export interface ReverseGeocodeRequest {
    lng: number;
    lat: number;
}

export interface GeocodeResponse {
    lng: number;
    lat: number;
    formattedAddress: string;
    postalCode: string;
}

export interface ReverseGeocodeResponse {
    formattedAddress: string;
    postalCode: string;
}

export interface FeedbackRequest {
    original_address: string;
    parsed_result?: Record<string, any>;
    user_suggestion?: string;
}

export async function translateAddress(request: TranslateRequest): Promise<TranslateResponse> {
    const response = await fetch(`${API_BASE}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: '翻译失败' }));
        // detail 可能是字符串或对象
        let message = '翻译失败';
        if (typeof error.detail === 'string') {
            message = error.detail;
        } else if (Array.isArray(error.detail)) {
            message = error.detail.map((e: any) => e.msg || e.message).join(', ');
        } else if (error.detail?.message) {
            message = error.detail.message;
        }
        throw new Error(message);
    }

    return response.json();
}

export async function geocodeAddress(request: GeocodeRequest): Promise<GeocodeResponse> {
    const response = await fetch(`${API_BASE}/geocode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error('Geocoding failed');
    }

    return response.json();
}

export async function reverseGeocode(request: ReverseGeocodeRequest): Promise<ReverseGeocodeResponse> {
    const response = await fetch(`${API_BASE}/reverse-geocode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        throw new Error('Reverse geocoding failed');
    }

    return response.json();
}

export async function submitFeedback(request: FeedbackRequest): Promise<{ status: string; message: string }> {
    const response = await fetch(`${API_BASE}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        let msg = '反馈失败';
        try {
            const data = await response.json();
            if (data.detail) msg = data.detail;
        } catch (e) { }
        throw new Error(msg);
    }
    return response.json();
}

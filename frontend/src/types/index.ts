export interface TranslatedAddress {
    fullAddress: string;
    addressLine1: string;
    addressLine2: string;
    district?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
}

export interface HistoryItem {
    id: string;
    originalAddress: string;
    translatedAddress: TranslatedAddress;
    coordinates?: {
        lng: number;
        lat: number;
    };
    useAbbreviation: boolean;
    createdAt: number;
}

export interface GeocodeResult {
    lng: number;
    lat: number;
    formattedAddress: string;
    postalCode: string;
}

export type AppState = 'initial' | 'ready' | 'translating' | 'success' | 'error' | 'replacing';

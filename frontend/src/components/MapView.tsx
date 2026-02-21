import { useEffect, useRef } from 'react';
import './MapView.css';

declare global {
    interface Window {
        AMap: any;
        _AMapSecurityConfig: any;
    }
}

interface MapViewProps {
    center?: { lng: number; lat: number } | null;
    address?: string;
    darkMode?: boolean;
}

// 中国中心坐标 (大致)
// Adjust lng slightly to the right to account for the panel covering the right side
const CHINA_CENTER = { lng: 128.0, lat: 32.0 };
const DEFAULT_ZOOM = 4.5;

export function MapView({ center, address: _address, darkMode = false }: MapViewProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);
    const markerRef = useRef<any>(null);

    useEffect(() => {
        if (!containerRef.current || !window.AMap) return;

        // Initialize map with Forbidden City as default
        if (!mapRef.current) {
            mapRef.current = new window.AMap.Map(containerRef.current, {
                zoom: DEFAULT_ZOOM,
                center: [CHINA_CENTER.lng, CHINA_CENTER.lat],
                mapStyle: darkMode ? 'amap://styles/dark' : 'amap://styles/whitesmoke',
                features: ['bg', 'road', 'building', 'point'],
            });
        }

        // Update map style when darkMode changes
        if (mapRef.current) {
            mapRef.current.setMapStyle(darkMode ? 'amap://styles/dark' : 'amap://styles/whitesmoke');
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.destroy();
                mapRef.current = null;
            }
        };
    }, [darkMode]);

    useEffect(() => {
        if (!mapRef.current) return;
        const map = mapRef.current;

        // If center is null (e.g. cleared or initial), fly back to default China view
        if (!center) {
            map.setZoomAndCenter(DEFAULT_ZOOM, [CHINA_CENTER.lng, CHINA_CENTER.lat], true);
            if (markerRef.current) {
                map.remove(markerRef.current);
                markerRef.current = null;
            }
            return;
        }

        // Remove existing marker
        if (markerRef.current) {
            map.remove(markerRef.current);
        }

        // Create new marker
        // Create new marker with custom content (breathing circle)
        const markerContent = `
            <div class="map-marker">
                <div class="map-marker-dot" style="background-color: ${darkMode ? '#0A84FF' : '#007AFF'};"></div>
                <div class="map-marker-ring" style="background-color: ${darkMode ? '#0A84FF' : '#007AFF'};"></div>
            </div>
        `;

        markerRef.current = new window.AMap.Marker({
            position: [center.lng, center.lat],
            anchor: 'center', // Change anchor to center for circular marker
            content: markerContent,
            offset: new window.AMap.Pixel(0, 0),
        });

        // Add click event to marker to zoom in max
        markerRef.current.on('click', () => {
            // Zoom to level 18 (near max)
            map.setZoom(18);
            // Re-calculate offset for zoom 18
            const LNG_OFFSET_AT_ZOOM_18 = 0.0009;
            map.panTo([center.lng + LNG_OFFSET_AT_ZOOM_18, center.lat]);
        });

        map.add(markerRef.current);

        // Fly to location
        // Offset the center to the left (negative x) to account for the panel on the right
        // Assuming panel takes up roughly 640px + margins on the right side
        // We want the visual center to be shifted left.

        // Calculate offset based on window width if possible, or use a fixed offset
        // Since we can't easily get pixel-to-lnglat conversion without map instance methods effectively here,
        // we can use map.setCenter with an offset pixel value if supported, or panBy.

        // Use setZoom and setCenter for smoother animation instead of setZoomAndCenter
        // First pan to the location, then zoom in
        // Calculate the offset target center for smooth animation
        // We want the marker to appear in the visible area on the left
        // The right panel takes up space, so we shift the map center to the RIGHT (positive x)
        // This makes the marker appear to the LEFT relative to the center



        // Use a simple longitude offset for smooth positioning.
        // At zoom 16, adding ~0.0035 to longitude effectively shifts the center right
        // causing the marker to appear on the left side of the screen.
        const LNG_OFFSET_AT_ZOOM_16 = 0.0035;

        // Ensure zoom level is set
        map.setZoom(16);

        // Pan to the offset center for smooth animation
        map.panTo([center.lng + LNG_OFFSET_AT_ZOOM_16, center.lat]);
    }, [center, darkMode]);

    return (
        <div className="map-view">
            <div ref={containerRef} className="map-container" />
        </div>
    );
}

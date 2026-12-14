import { useState, useEffect } from 'react';
import { useCityStore } from '@/store/cityStore';

export function useGeolocation() {
    const { setCity } = useCityStore();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    // Using a free reverse geocoding API (OpenStreetMap Nominatim)
                    // Documentation: https://nominatim.org/release-docs/develop/api/Reverse/
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&zoom=10`,
                        {
                            headers: {
                                'Accept-Language': 'en'
                            }
                        }
                    );

                    if (!response.ok) throw new Error('Failed to fetch location data');

                    const data = await response.json();
                    // Nominatim provides various location granularities
                    let city = data.address.city || data.address.state_district || data.address.town || data.address.county;

                    // Normalize standard cities since our DB has strict names
                    const addrStr = JSON.stringify(data.address).toLowerCase();
                    if (addrStr.includes("bangalore") || addrStr.includes("bengaluru")) {
                        city = "Bangalore";
                    } else if (addrStr.includes("delhi") || addrStr.includes("new delhi")) {
                        city = "Delhi";
                    } else if (addrStr.includes("mumbai") || addrStr.includes("bombay")) {
                        city = "Mumbai";
                    } else if (addrStr.includes("hyderabad")) {
                        city = "Hyderabad";
                    } else if (addrStr.includes("chennai") || addrStr.includes("madras")) {
                        city = "Chennai";
                    } else if (addrStr.includes("pune")) {
                        city = "Pune";
                    }

                    if (city) {
                        setCity(city);
                    } else {
                        setError('Could not determine your city.');
                    }
                } catch (err) {
                    console.error("Geocoding Error:", err);
                    setError('Failed to resolve your location.');
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                setError(err.message);
                setLoading(false);
            }
        );
    }, [setCity]);

    return { loading, error };
}

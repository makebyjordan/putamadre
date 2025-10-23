interface GeolocationResult {
  latitude: number;
  longitude: number;
  address: string;
}

/**
 * Obtiene la ubicación actual del usuario usando la API de geolocalización del navegador
 * y convierte las coordenadas en una dirección legible usando Nominatim (OpenStreetMap)
 */
export async function getCurrentLocation(): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocalización no soportada por el navegador'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse geocoding usando Nominatim (OpenStreetMap) - gratuito
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'SistemaFichaje/1.0'
              }
            }
          );
          
          if (!response.ok) {
            throw new Error('Error obteniendo dirección');
          }
          
          const data = await response.json();
          
          // Construir dirección legible
          const address = data.address;
          let formattedAddress = '';
          
          if (address.road) {
            formattedAddress += address.road;
            if (address.house_number) {
              formattedAddress += ` ${address.house_number}`;
            }
          } else if (address.pedestrian) {
            formattedAddress += address.pedestrian;
          } else if (address.suburb) {
            formattedAddress += address.suburb;
          }
          
          if (address.city || address.town || address.village) {
            formattedAddress += `, ${address.city || address.town || address.village}`;
          }
          
          if (address.country) {
            formattedAddress += `, ${address.country}`;
          }
          
          // Si no se pudo construir una dirección, usar coordenadas
          if (!formattedAddress.trim()) {
            formattedAddress = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
          }
          
          resolve({
            latitude,
            longitude,
            address: formattedAddress
          });
        } catch (error) {
          // Si falla el reverse geocoding, devolver solo coordenadas
          resolve({
            latitude,
            longitude,
            address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          });
        }
      },
      (error) => {
        let errorMessage = 'Error obteniendo ubicación';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permiso de ubicación denegado. Activa la geolocalización en tu navegador.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Ubicación no disponible';
            break;
          case error.TIMEOUT:
            errorMessage = 'Tiempo de espera agotado';
            break;
        }
        
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
}

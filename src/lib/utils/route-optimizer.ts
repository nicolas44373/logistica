interface Location {
  id: string;
  lat: number;
  lng: number;
  peso?: number;
  nombre?: string;
}

// Algoritmo del vecino más cercano (Nearest Neighbor)
export const optimizeRoute = (
  locations: Location[],
  startLat: number,
  startLng: number
): Location[] => {
  if (locations.length === 0) return [];
  if (locations.length === 1) return locations;

  const unvisited = [...locations];
  const route: Location[] = [];
  let currentLat = startLat;
  let currentLng = startLng;

  while (unvisited.length > 0) {
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    // Encontrar el punto más cercano
    unvisited.forEach((location, index) => {
      const distance = calculateDistance(
        currentLat,
        currentLng,
        location.lat,
        location.lng
      );
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    // Mover el punto más cercano a la ruta
    const nearest = unvisited.splice(nearestIndex, 1)[0];
    route.push(nearest);
    currentLat = nearest.lat;
    currentLng = nearest.lng;
  }

  return route;
};

// Fórmula de Haversine para calcular distancia entre dos puntos
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Radio de la Tierra en km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

// Calcular distancia total de la ruta
export const calculateTotalDistance = (
  route: Location[],
  startLat?: number,
  startLng?: number
): number => {
  let total = 0;

  // Distancia desde el punto de inicio al primer pedido
  if (startLat && startLng && route.length > 0) {
    total += calculateDistance(startLat, startLng, route[0].lat, route[0].lng);
  }

  // Distancia entre pedidos
  for (let i = 0; i < route.length - 1; i++) {
    total += calculateDistance(
      route[i].lat,
      route[i].lng,
      route[i + 1].lat,
      route[i + 1].lng
    );
  }

  return total;
};

// Calcular tiempo estimado (asumiendo velocidad promedio de 30 km/h en ciudad)
export const calculateEstimatedTime = (distanceKm: number): number => {
  const avgSpeedKmH = 30;
  const timeHours = distanceKm / avgSpeedKmH;
  const timeMinutes = Math.round(timeHours * 60);
  
  // Agregar tiempo estimado por parada (10 min por entrega)
  return timeMinutes;
};
export const geocodeAddress = async (
  direccion: string,
  localidad: string
): Promise<{ lat: number; lng: number } | null> => {
  try {
    const query = encodeURIComponent(`${direccion}, ${localidad}, Argentina`);
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${query}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}&country=AR`
    );
    
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      return { lat, lng };
    }
    
    return null;
  } catch (error) {
    console.error('Error geocoding:', error);
    return null;
  }
};
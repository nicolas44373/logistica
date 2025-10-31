'use client';

import React, { useEffect, useRef } from 'react';

interface Location {
  id: string;
  nombre: string;
  lat: number;
  lng: number;
  orden?: number;
}

interface MapaRutaProps {
  locations: Location[];
  center?: { lat: number; lng: number };
}

export const MapaRuta: React.FC<MapaRutaProps> = ({
  locations,
  center = { lat: -26.8083, lng: -65.2176 },
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const initializeMap = async () => {
      const mapboxgl = (await import('mapbox-gl')).default;

      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

      const map = new mapboxgl.Map({
        container: mapContainer.current!,
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [center.lng, center.lat],
        zoom: 12,
      });

      mapRef.current = map;

      map.on('load', () => {
        map.addControl(new mapboxgl.NavigationControl(), 'top-right');

        const homeMarker = document.createElement('div');
        homeMarker.innerHTML = `
          <div style="
            background-color: #16a34a;
            color: white;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
            border: 3px solid white;
            cursor: pointer;
          ">
            🏢
          </div>
        `;

        new mapboxgl.Marker(homeMarker)
          .setLngLat([center.lng, center.lat])
          .setPopup(
            new mapboxgl.Popup({ offset: 25 }).setHTML(`
              <div style="padding: 8px;">
                <strong>Punto de Partida</strong><br/>
                <small>Depósito/Oficina</small>
              </div>
            `)
          )
          .addTo(map);

        locations.forEach((location, index) => {
          const el = document.createElement('div');
          el.innerHTML = `
            <div style="
              background-color: #3b82f6;
              color: white;
              width: 36px;
              height: 36px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 14px;
              box-shadow: 0 4px 6px rgba(0,0,0,0.3);
              border: 3px solid white;
              cursor: pointer;
              transition: transform 0.2s;
            " 
            onmouseover="this.style.transform='scale(1.2)'"
            onmouseout="this.style.transform='scale(1)'">
              ${location.orden || index + 1}
            </div>
          `;

          const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
            <div style="padding: 10px; min-width: 150px;">
              <strong style="font-size: 14px;">${location.nombre}</strong><br/>
              <small style="color: #666;">Parada #${location.orden || index + 1}</small>
            </div>
          `);

          new mapboxgl.Marker(el)
            .setLngLat([location.lng, location.lat])
            .setPopup(popup)
            .addTo(map);
        });

        if (locations.length > 1) {
          const coordinates = [
            [center.lng, center.lat],
            ...locations.map((loc) => [loc.lng, loc.lat]),
          ];

          map.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: coordinates,
              },
            },
          });

          map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 4,
              'line-opacity': 0.75,
            },
          });
        }

        if (locations.length > 0) {
          const bounds = new mapboxgl.LngLatBounds();
          bounds.extend([center.lng, center.lat]);
          locations.forEach((loc) => {
            bounds.extend([loc.lng, loc.lat]);
          });
          map.fitBounds(bounds, {
            padding: { top: 50, bottom: 50, left: 50, right: 50 },
            maxZoom: 15,
          });
        }
      });
    };

    initializeMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [locations, center]);

  return (
    <div className="relative w-full h-[500px] rounded-lg overflow-hidden border-2 border-gray-300 shadow-lg">
      <div ref={mapContainer} className="w-full h-full" />
      
      <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-lg border border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white text-sm">
            🏢
          </div>
          <span className="text-sm font-medium">Punto de Partida</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            1
          </div>
          <span className="text-sm font-medium">Entregas</span>
        </div>
      </div>

      {!mapRef.current && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600">Cargando mapa...</p>
          </div>
        </div>
      )}
    </div>
  );
};
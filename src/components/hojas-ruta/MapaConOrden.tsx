'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Location {
  id: string;
  nombre: string;
  lat: number;
  lng: number;
  orden: number;
}

interface MapaConOrdenProps {
  locations: Location[];
  center?: { lat: number; lng: number };
  onReorder?: (newOrder: Location[]) => void;
  showOptimizeButton?: boolean;
}

export const MapaConOrden: React.FC<MapaConOrdenProps> = ({
  locations,
  center = { lat: -26.8083, lng: -65.2176 },
  onReorder,
  showOptimizeButton = false,
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    initializeMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapRef.current) {
      updateMarkers();
    }
  }, [locations]);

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
      
      // Marcador de inicio
      addStartMarker(map, center);
      
      // Marcadores de pedidos
      updateMarkers();
      
      // Dibujar la ruta
      drawRoute(map);
    });
  };

  const addStartMarker = (map: any, center: { lat: number; lng: number }) => {
    const mapboxgl = require('mapbox-gl');
    
    const homeMarker = document.createElement('div');
    homeMarker.innerHTML = `
      <div style="
        background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
        color: white;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        border: 4px solid white;
        cursor: pointer;
        animation: pulse 2s infinite;
      ">
        🏢
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      </style>
    `;

    new mapboxgl.Marker(homeMarker)
      .setLngLat([center.lng, center.lat])
      .setPopup(
        new mapboxgl.Popup({ offset: 30 }).setHTML(`
          <div style="padding: 12px; min-width: 150px;">
            <strong style="font-size: 16px; color: #16a34a;">🏢 INICIO</strong><br/>
            <small style="color: #666;">Punto de Partida</small>
          </div>
        `)
      )
      .addTo(map);
  };

  const updateMarkers = () => {
    if (!mapRef.current) return;
    
    const mapboxgl = require('mapbox-gl');

    // Limpiar marcadores anteriores
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Crear nuevos marcadores
    locations.forEach((location) => {
      const el = document.createElement('div');
      const color = getColorByOrder(location.orden, locations.length);
      
      el.innerHTML = `
        <div style="
          background: ${color};
          color: white;
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 18px;
          box-shadow: 0 6px 16px rgba(0,0,0,0.4);
          border: 4px solid white;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
        " 
        onmouseover="this.style.transform='scale(1.3)'; this.style.zIndex='1000';"
        onmouseout="this.style.transform='scale(1)'; this.style.zIndex='auto';">
          ${location.orden}
          <div style="
            position: absolute;
            bottom: -8px;
            right: -8px;
            background: white;
            color: ${color};
            width: 20px;
            height: 20px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: bold;
            border: 2px solid ${color};
          ">
            ${location.orden}º
          </div>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 30 }).setHTML(`
        <div style="padding: 12px; min-width: 180px;">
          <div style="
            background: ${color};
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-weight: bold;
            margin-bottom: 8px;
            text-align: center;
          ">
            PARADA #${location.orden}
          </div>
          <strong style="font-size: 15px;">${location.nombre}</strong><br/>
          <small style="color: #666;">
            ${location.orden === 1 ? '🚩 Primera parada' : 
              location.orden === locations.length ? '🏁 Última parada' : 
              `Orden: ${location.orden} de ${locations.length}`}
          </small>
        </div>
      `);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([location.lng, location.lat])
        .setPopup(popup)
        .addTo(mapRef.current);

      markersRef.current.push(marker);
    });

    // Ajustar vista
    fitBounds();
    
    // Redibujar ruta
    drawRoute(mapRef.current);
  };

  const getColorByOrder = (orden: number, total: number): string => {
    // Gradiente de colores del verde (primero) al rojo (último)
    const colors = [
      '#16a34a', // Verde (1º)
      '#22c55e', // Verde claro (2º)
      '#84cc16', // Lima (3º)
      '#eab308', // Amarillo (4º)
      '#f97316', // Naranja (5º)
      '#ef4444', // Rojo (último)
    ];
    
    if (total <= 1) return colors[0];
    
    const index = Math.floor(((orden - 1) / (total - 1)) * (colors.length - 1));
    return colors[Math.min(index, colors.length - 1)];
  };

  const drawRoute = (map: any) => {
    // Remover ruta anterior si existe
    if (map.getSource('route')) {
      map.removeLayer('route-layer');
      map.removeLayer('route-arrows');
      map.removeSource('route');
    }

    if (locations.length < 2) return;

    // Ordenar por orden
    const sortedLocations = [...locations].sort((a, b) => a.orden - b.orden);

    // Crear coordenadas de la ruta
    const coordinates = [
      [center.lng, center.lat], // Punto de inicio
      ...sortedLocations.map((loc) => [loc.lng, loc.lat]),
    ];

    // Agregar source de la ruta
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

    // Capa de línea con gradiente
    map.addLayer({
      id: 'route-layer',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': [
          'interpolate',
          ['linear'],
          ['line-progress'],
          0, '#16a34a',  // Verde al inicio
          0.5, '#eab308', // Amarillo en medio
          1, '#ef4444'   // Rojo al final
        ],
        'line-width': 5,
        'line-opacity': 0.8,
      },
    });

    // Flechas direccionales
    map.addLayer({
      id: 'route-arrows',
      type: 'symbol',
      source: 'route',
      layout: {
        'symbol-placement': 'line',
        'text-field': '→',
        'text-size': 20,
        'text-keep-upright': false,
        'symbol-spacing': 100,
      },
      paint: {
        'text-color': '#1e40af',
        'text-halo-color': '#ffffff',
        'text-halo-width': 2,
      },
    });
  };

  const fitBounds = () => {
    if (!mapRef.current || locations.length === 0) return;

    const mapboxgl = require('mapbox-gl');
    const bounds = new mapboxgl.LngLatBounds();

    // Incluir punto de inicio
    bounds.extend([center.lng, center.lat]);

    // Incluir todos los pedidos
    locations.forEach((loc) => {
      bounds.extend([loc.lng, loc.lat]);
    });

    mapRef.current.fitBounds(bounds, {
      padding: { top: 80, bottom: 80, left: 80, right: 80 },
      maxZoom: 15,
    });
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    
    // Simular optimización (aquí llamarías a tu algoritmo)
    setTimeout(() => {
      const { optimizeRoute } = require('@/lib/utils/route-optimizer');
      
      const optimized = optimizeRoute(
        locations.map(loc => ({
          id: loc.id,
          lat: loc.lat,
          lng: loc.lng,
          nombre: loc.nombre,
        })),
        center.lat,
        center.lng
      );

      const reordered = optimized.map((loc: any, index: number) => ({
        ...loc,
        orden: index + 1,
      }));

      onReorder?.(reordered);
      setIsOptimizing(false);
    }, 1000);
  };

  return (
    <div className="relative">
      <div className="relative w-full h-[600px] rounded-lg overflow-hidden border-2 border-gray-300 shadow-xl">
        <div ref={mapContainer} className="w-full h-full" />

        {/* Leyenda mejorada */}
        <div className="absolute top-4 left-4 bg-white p-4 rounded-lg shadow-xl border border-gray-200 max-w-xs">
          <h3 className="font-bold text-sm mb-3 text-gray-800">
            📍 ORDEN DE ENTREGAS
          </h3>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                🏢
              </div>
              <span className="text-sm font-medium">Punto de Partida</span>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                1-{locations.length}
              </div>
              <span className="text-sm font-medium">Secuencia Optimizada</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              <span className="font-semibold text-green-600">Verde:</span> Primeras paradas<br/>
              <span className="font-semibold text-yellow-600">Amarillo:</span> Paradas medias<br/>
              <span className="font-semibold text-red-600">Rojo:</span> Últimas paradas
            </p>
          </div>
        </div>

        {/* Botón de optimizar */}
        {showOptimizeButton && onReorder && (
          <div className="absolute bottom-4 right-4">
            <button
              onClick={handleOptimize}
              disabled={isOptimizing}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg shadow-xl font-bold transition-all disabled:bg-gray-400 flex items-center gap-2"
            >
              {isOptimizing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Optimizando...
                </>
              ) : (
                <>
                  ⚡ Optimizar Ruta
                </>
              )}
            </button>
          </div>
        )}

        {/* Estadísticas */}
        <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-xl border border-gray-200">
          <div className="flex items-center gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total paradas:</span>
              <span className="font-bold ml-1">{locations.length}</span>
            </div>
          </div>
        </div>

        {/* Loading */}
        {!mapRef.current && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Cargando mapa...</p>
            </div>
          </div>
        )}
      </div>

      {/* Lista de paradas debajo del mapa */}
      <div className="mt-4 bg-white rounded-lg border-2 border-gray-200 p-4">
        <h3 className="font-bold mb-3">📋 Secuencia de Entregas:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {locations
            .sort((a, b) => a.orden - b.orden)
            .map((loc) => (
              <div
                key={loc.id}
                className="flex items-center gap-3 p-2 rounded border border-gray-200 hover:bg-gray-50"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                  style={{ background: getColorByOrder(loc.orden, locations.length) }}
                >
                  {loc.orden}
                </div>
                <div className="flex-grow min-w-0">
                  <p className="font-medium text-sm truncate">{loc.nombre}</p>
                  <p className="text-xs text-gray-500">
                    {loc.orden === 1 ? '🚩 Primera' : 
                     loc.orden === locations.length ? '🏁 Última' : 
                     `Parada ${loc.orden}`}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
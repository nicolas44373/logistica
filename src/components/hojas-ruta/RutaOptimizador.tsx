'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Pedido, Vehiculo, Chofer } from '@/lib/types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { MapaConOrden } from './MapaConOrden';
import { optimizeRoute, calculateTotalDistance, calculateEstimatedTime } from '@/lib/utils/route-optimizer';

export const RutaOptimizador: React.FC = () => {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [choferes, setChoferes] = useState<Chofer[]>([]);
  const [selectedVehiculo, setSelectedVehiculo] = useState('');
  const [selectedChofer, setSelectedChofer] = useState('');
  const [loading, setLoading] = useState(false);
  const [rutaOptimizada, setRutaOptimizada] = useState<any[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState('');

  const PUNTO_INICIO = { lat: -26.8083, lng: -65.2176 }; // Tucumán

  useEffect(() => {
    fetchData();
  }, [fecha]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch pedidos pendientes para la fecha
      const { data: pedidosData, error: pedidosError } = await supabase
        .from('pedidos')
        .select('*, cliente:clientes(*)')
        .eq('fecha_pedido', fecha)
        .eq('estado', 'pendiente');

      if (pedidosError) {
        console.error('Error fetching pedidos:', pedidosError);
        setError('Error al cargar pedidos: ' + pedidosError.message);
      }

      setPedidos(pedidosData || []);

      // Fetch vehículos disponibles
      const { data: vehiculosData, error: vehiculosError } = await supabase
        .from('vehiculos')
        .select('*')
        .eq('estado', 'disponible');

      if (vehiculosError) {
        console.error('Error fetching vehiculos:', vehiculosError);
      }

      setVehiculos(vehiculosData || []);

      // Fetch choferes
      const { data: choferesData, error: choferesError } = await supabase
        .from('choferes')
        .select('*');

      if (choferesError) {
        console.error('Error fetching choferes:', choferesError);
      }

      setChoferes(choferesData || []);

    } catch (error) {
      console.error('Error general:', error);
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizar = () => {
    const locationsToOptimize = pedidos
      .filter((p) => p.cliente?.latitud && p.cliente?.longitud)
      .map((p) => ({
        id: p.id,
        lat: p.cliente!.latitud!,
        lng: p.cliente!.longitud!,
        nombre: p.cliente!.nombre,
        peso: p.peso_kg,
      }));

    const optimized = optimizeRoute(locationsToOptimize, PUNTO_INICIO.lat, PUNTO_INICIO.lng);

    const rutaConOrden = optimized.map((loc, index) => ({
      ...loc,
      orden: index + 1,
    }));

    setRutaOptimizada(rutaConOrden);
    setShowPreview(true);
  };

  const handleGenerarRuta = async () => {
    if (!selectedVehiculo || !selectedChofer || rutaOptimizada.length === 0) {
      alert('Debes optimizar la ruta y seleccionar vehículo y chofer');
      return;
    }

    setLoading(true);

    try {
      const distanciaTotal = calculateTotalDistance(rutaOptimizada, PUNTO_INICIO.lat, PUNTO_INICIO.lng);
      const tiempoEstimado = calculateEstimatedTime(distanciaTotal) + (rutaOptimizada.length * 10); // +10 min por parada

      const { data: hojaRuta, error: hojaError } = await supabase
        .from('hojas_ruta')
        .insert({
          fecha,
          vehiculo_id: selectedVehiculo,
          chofer_id: selectedChofer,
          estado: 'pendiente',
          distancia_total_km: distanciaTotal,
          tiempo_estimado_min: tiempoEstimado,
          orden_ruta: rutaOptimizada,
        })
        .select()
        .single();

      if (hojaError) throw hojaError;

      const detalles = rutaOptimizada.map((loc) => ({
        hoja_ruta_id: hojaRuta.id,
        pedido_id: loc.id,
        orden: loc.orden,
        estado: 'pendiente',
      }));

      const { error: detallesError } = await supabase
        .from('detalle_ruta')
        .insert(detalles);

      if (detallesError) throw detallesError;

      const pedidoIds = rutaOptimizada.map((loc) => loc.id);
      await supabase
        .from('pedidos')
        .update({ estado: 'asignado' })
        .in('id', pedidoIds);

      alert('¡Hoja de ruta generada exitosamente!');
      window.location.href = `/hojas-ruta/${hojaRuta.id}`;
    } catch (error) {
      console.error('Error generando ruta:', error);
      alert('Error al generar la ruta: ' + (error as any).message);
    } finally {
      setLoading(false);
    }
  };

  const pedidosConUbicacion = pedidos.filter(
    (p) => p.cliente?.latitud && p.cliente?.longitud
  );

  const pedidosSinUbicacion = pedidos.filter(
    (p) => !p.cliente?.latitud || !p.cliente?.longitud
  );

  if (loading && pedidos.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Configuración */}
      <Card>
        <h2 className="text-xl font-bold mb-4">⚙️ Configuración</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">📅 Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              📦 Pedidos Pendientes
            </label>
            <div className="text-3xl font-bold text-blue-600">
              {pedidosConUbicacion.length}
            </div>
            <p className="text-xs text-gray-600">con ubicación válida</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              🚚 Vehículos / 👨‍✈️ Choferes
            </label>
            <div className="text-3xl font-bold text-green-600">
              {vehiculos.length} / {choferes.length}
            </div>
            <p className="text-xs text-gray-600">disponibles</p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">❌ {error}</p>
          </div>
        )}
      </Card>

      {/* Mensajes de Estado */}
      {pedidos.length === 0 && !loading && (
        <Card>
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold mb-2">No hay pedidos pendientes</h3>
            <p className="text-gray-600 mb-4">
              No se encontraron pedidos pendientes para la fecha{' '}
              <span className="font-bold">{new Date(fecha).toLocaleDateString('es-AR')}</span>
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-sm text-blue-800 mb-2">💡 <strong>Sugerencias:</strong></p>
              <ul className="text-sm text-blue-700 text-left space-y-1">
                <li>• Cambia la fecha para buscar otros pedidos</li>
                <li>• Ve a la sección <strong>Pedidos</strong> para crear nuevos</li>
                <li>• Verifica que los pedidos tengan estado "pendiente"</li>
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Warning de pedidos sin geocodificar */}
      {pedidosSinUbicacion.length > 0 && (
        <Card>
          <div className="bg-orange-50 border-l-4 border-orange-500 p-4">
            <div className="flex items-start">
              <div className="text-2xl mr-3">⚠️</div>
              <div>
                <h3 className="font-bold text-orange-800 mb-2">
                  {pedidosSinUbicacion.length} pedidos sin geocodificar
                </h3>
                <p className="text-sm text-orange-700 mb-3">
                  Los siguientes pedidos no tienen ubicación válida y no se incluirán en la ruta:
                </p>
                <div className="space-y-1">
                  {pedidosSinUbicacion.map((pedido) => (
                    <p key={pedido.id} className="text-sm text-orange-600">
                      • <strong>{pedido.cliente?.nombre}</strong> - {pedido.cliente?.direccion}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Lista de pedidos disponibles */}
      {pedidosConUbicacion.length > 0 && !showPreview && (
        <Card>
          <h3 className="font-bold text-lg mb-3">
            📋 Pedidos Disponibles ({pedidosConUbicacion.length})
          </h3>
          <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
            {pedidosConUbicacion.map((pedido) => (
              <div
                key={pedido.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded border"
              >
                <div>
                  <p className="font-medium">{pedido.cliente?.nombre}</p>
                  <p className="text-sm text-gray-600">
                    📍 {pedido.cliente?.direccion}, {pedido.cliente?.localidad}
                  </p>
                </div>
                <div className="text-right text-sm">
                  {pedido.peso_kg && <p>⚖️ {pedido.peso_kg} kg</p>}
                  {pedido.prioridad && (
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        pedido.prioridad === 'alta'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {pedido.prioridad}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Button onClick={handleOptimizar} className="w-full" size="lg">
            ⚡ Calcular Ruta Óptima ({pedidosConUbicacion.length} pedidos)
          </Button>
        </Card>
      )}

      {/* Preview de ruta optimizada */}
      {showPreview && rutaOptimizada.length > 0 && (
        <>
          <Card>
            <h3 className="font-bold text-lg mb-4">🗺️ Ruta Optimizada</h3>
            <MapaConOrden
              locations={rutaOptimizada}
              center={PUNTO_INICIO}
              onReorder={setRutaOptimizada}
              showOptimizeButton={true}
            />

            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-bold mb-2">📊 Resumen de la Ruta:</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Distancia Total:</p>
                  <p className="font-bold text-lg">
                    {calculateTotalDistance(rutaOptimizada, PUNTO_INICIO.lat, PUNTO_INICIO.lng).toFixed(2)} km
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Tiempo Estimado:</p>
                  <p className="font-bold text-lg">
                    {Math.floor((calculateEstimatedTime(calculateTotalDistance(rutaOptimizada, PUNTO_INICIO.lat, PUNTO_INICIO.lng)) + rutaOptimizada.length * 10) / 60)}h{' '}
                    {(calculateEstimatedTime(calculateTotalDistance(rutaOptimizada, PUNTO_INICIO.lat, PUNTO_INICIO.lng)) + rutaOptimizada.length * 10) % 60}m
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Total Entregas:</p>
                  <p className="font-bold text-lg">{rutaOptimizada.length}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-lg mb-4">🚚 Asignar Vehículo y Chofer</h3>
            
            {vehiculos.length === 0 && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-yellow-800 text-sm">
                  ⚠️ No hay vehículos disponibles. Ve a la sección Vehículos para crear uno.
                </p>
              </div>
            )}

            {choferes.length === 0 && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-yellow-800 text-sm">
                  ⚠️ No hay choferes registrados. Ve a la sección Choferes para crear uno.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2">🚚 Vehículo</label>
                <select
                  value={selectedVehiculo}
                  onChange={(e) => setSelectedVehiculo(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  disabled={vehiculos.length === 0}
                >
                  <option value="">Seleccionar...</option>
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.patente} - {v.modelo} ({v.capacidad_kg} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">👨‍✈️ Chofer</label>
                <select
                  value={selectedChofer}
                  onChange={(e) => setSelectedChofer(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  disabled={choferes.length === 0}
                >
                  <option value="">Seleccionar...</option>
                  {choferes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} - DNI: {c.dni}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              onClick={handleGenerarRuta}
              disabled={loading || !selectedVehiculo || !selectedChofer || vehiculos.length === 0 || choferes.length === 0}
              className="w-full"
              variant="primary"
              size="lg"
            >
              {loading ? '⏳ Generando...' : '✅ Generar Hoja de Ruta'}
            </Button>
          </Card>
        </>
      )}
    </div>
  );
};
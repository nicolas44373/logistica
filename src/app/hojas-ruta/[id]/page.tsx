'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { HojaRuta, DetalleRuta } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { MapaConOrden } from '@/components/hojas-ruta/MapaConOrden';

export default function HojaRutaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [hoja, setHoja] = useState<HojaRuta | null>(null);
  const [detalles, setDetalles] = useState<DetalleRuta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchHojaRuta(params.id as string);
    }
  }, [params.id]);

  const fetchHojaRuta = async (id: string) => {
    try {
      // Fetch hoja de ruta
      const { data: hojaData, error: hojaError } = await supabase
        .from('hojas_ruta')
        .select(`
          *,
          vehiculo:vehiculos(*),
          chofer:choferes(*)
        `)
        .eq('id', id)
        .single();

      if (hojaError) throw hojaError;
      setHoja(hojaData);

      // Fetch detalles
      const { data: detallesData, error: detallesError } = await supabase
        .from('detalle_ruta')
        .select(`
          *,
          pedido:pedidos(
            *,
            cliente:clientes(*)
          )
        `)
        .eq('hoja_ruta_id', id)
        .order('orden');

      if (detallesError) throw detallesError;
      setDetalles(detallesData || []);
    } catch (error) {
      console.error('Error fetching hoja de ruta:', error);
    } finally {
      setLoading(false);
    }
  };

  const iniciarRuta = async () => {
    if (!hoja) return;

    try {
      const { error } = await supabase
        .from('hojas_ruta')
        .update({ estado: 'en_curso' })
        .eq('id', hoja.id);

      if (error) throw error;
      
      // Actualizar estado del vehículo
      await supabase
        .from('vehiculos')
        .update({ estado: 'en_ruta' })
        .eq('id', hoja.vehiculo_id);

      fetchHojaRuta(params.id as string);
    } catch (error) {
      console.error('Error iniciando ruta:', error);
      alert('Error al iniciar la ruta');
    }
  };

  const completarRuta = async () => {
    if (!hoja) return;

    try {
      const { error } = await supabase
        .from('hojas_ruta')
        .update({ estado: 'completada' })
        .eq('id', hoja.id);

      if (error) throw error;

      // Actualizar estado del vehículo
      await supabase
        .from('vehiculos')
        .update({ estado: 'disponible' })
        .eq('id', hoja.vehiculo_id);

      fetchHojaRuta(params.id as string);
    } catch (error) {
      console.error('Error completando ruta:', error);
      alert('Error al completar la ruta');
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      entregado: 'bg-green-100 text-green-800',
      cancelado: 'bg-red-100 text-red-800',
      reprogramado: 'bg-orange-100 text-orange-800',
    };
    return badges[estado as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Cargando detalles...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!hoja) {
    return (
      <div className="p-8">
        <Card>
          <p className="text-center py-8 text-gray-600">Hoja de ruta no encontrada</p>
        </Card>
      </div>
    );
  }

  // Preparar datos para el mapa
  const locationsForMap = detalles
    .filter((d) => d.pedido?.cliente?.latitud && d.pedido?.cliente?.longitud)
    .map((d) => ({
      id: d.id,
      nombre: d.pedido?.cliente?.nombre || 'Cliente',
      lat: d.pedido?.cliente?.latitud!,
      lng: d.pedido?.cliente?.longitud!,
      orden: d.orden,
    }));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:underline flex items-center gap-2"
      >
        ← Volver a Hojas de Ruta
      </button>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            📋 Hoja de Ruta - {format(new Date(hoja.fecha), 'dd/MM/yyyy', { locale: es })}
          </h1>
          <p className="text-gray-600">ID: {hoja.id.slice(0, 8)}...</p>
        </div>
        
        <div className="flex gap-2">
          {hoja.estado === 'pendiente' && (
            <Button onClick={iniciarRuta}>
              🚀 Iniciar Ruta
            </Button>
          )}
          {hoja.estado === 'en_curso' && (
            <Button onClick={completarRuta} variant="primary">
              ✅ Completar Ruta
            </Button>
          )}
        </div>
      </div>

      {/* Información Principal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <h3 className="font-bold text-sm text-gray-600 mb-2">🚚 Vehículo</h3>
          <p className="text-lg font-semibold">{hoja.vehiculo?.patente}</p>
          <p className="text-sm text-gray-600">{hoja.vehiculo?.modelo}</p>
          <p className="text-xs text-gray-500 mt-1">
            Capacidad: {hoja.vehiculo?.capacidad_kg} kg
          </p>
        </Card>

        <Card>
          <h3 className="font-bold text-sm text-gray-600 mb-2">👨‍✈️ Chofer</h3>
          <p className="text-lg font-semibold">{hoja.chofer?.nombre}</p>
          <p className="text-sm text-gray-600">DNI: {hoja.chofer?.dni}</p>
          {hoja.chofer?.telefono && (
            <p className="text-xs text-gray-500 mt-1">
              Tel: {hoja.chofer.telefono}
            </p>
          )}
        </Card>

        <Card>
          <h3 className="font-bold text-sm text-gray-600 mb-2">📊 Estado</h3>
          <span
            className={`inline-block px-3 py-1 rounded text-sm font-medium ${
              hoja.estado === 'pendiente'
                ? 'bg-yellow-100 text-yellow-800'
                : hoja.estado === 'en_curso'
                ? 'bg-blue-100 text-blue-800'
                : hoja.estado === 'completada'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {hoja.estado === 'en_curso' ? '🚗 En Curso' :
             hoja.estado === 'completada' ? '✅ Completada' :
             hoja.estado === 'pendiente' ? '⏳ Pendiente' :
             '❌ Cancelada'}
          </span>
        </Card>
      </div>

      {/* Estadísticas de la Ruta */}
      {(hoja.distancia_total_km || hoja.tiempo_estimado_min) && (
        <Card className="mb-6">
          <h3 className="font-bold text-lg mb-4">📈 Estadísticas de la Ruta</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {hoja.distancia_total_km && (
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <h3 className="font-bold text-sm text-gray-600 mb-2">
                  🛣️ Distancia Total
                </h3>
                <p className="text-3xl font-bold text-blue-600">
                  {hoja.distancia_total_km.toFixed(2)}
                </p>
                <p className="text-sm text-gray-600">kilómetros</p>
              </div>
            )}
            {hoja.tiempo_estimado_min && (
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <h3 className="font-bold text-sm text-gray-600 mb-2">
                  ⏱️ Tiempo Estimado
                </h3>
                <p className="text-3xl font-bold text-purple-600">
                  {Math.floor(hoja.tiempo_estimado_min / 60)}h{' '}
                  {hoja.tiempo_estimado_min % 60}m
                </p>
                <p className="text-sm text-gray-600">duración</p>
              </div>
            )}
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <h3 className="font-bold text-sm text-gray-600 mb-2">
                📦 Total Entregas
              </h3>
              <p className="text-3xl font-bold text-green-600">
                {detalles.length}
              </p>
              <p className="text-sm text-gray-600">pedidos</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <h3 className="font-bold text-sm text-gray-600 mb-2">
                ✅ Completadas
              </h3>
              <p className="text-3xl font-bold text-orange-600">
                {detalles.filter(d => d.estado === 'entregado').length}
              </p>
              <p className="text-sm text-gray-600">de {detalles.length}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Mapa Interactivo con Orden de Ruta */}
      {locationsForMap.length > 0 && (
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">🗺️ Mapa de Ruta Optimizada</h2>
          <MapaConOrden
            locations={locationsForMap}
            center={{ lat: -26.8083, lng: -65.2176 }}
          />
        </div>
      )}

      {/* Lista Detallada de Entregas */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">
          📋 Detalle de Entregas ({detalles.length})
        </h2>

        <div className="space-y-3">
          {detalles.map((detalle, index) => (
            <Card key={detalle.id} className="hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                {/* Número de orden con color */}
                <div 
                  className="flex-shrink-0 w-12 h-12 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg"
                  style={{
                    background: 
                      detalle.orden === 1 ? '#16a34a' :
                      detalle.orden === detalles.length ? '#ef4444' :
                      '#3b82f6'
                  }}
                >
                  {detalle.orden}
                </div>
                
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">
                        {detalle.pedido?.cliente?.nombre}
                      </h3>
                      <p className="text-sm text-gray-600">
                        📍 {detalle.pedido?.cliente?.direccion}
                      </p>
                      <p className="text-sm text-gray-600">
                        🏘️ {detalle.pedido?.cliente?.localidad}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getEstadoBadge(
                          detalle.estado
                        )}`}
                      >
                        {detalle.estado === 'pendiente' ? '⏳ Pendiente' :
                         detalle.estado === 'entregado' ? '✅ Entregado' :
                         detalle.estado === 'cancelado' ? '❌ Cancelado' :
                         '🔄 Reprogramado'}
                      </span>
                      {detalle.orden === 1 && (
                        <p className="text-xs text-green-600 mt-1 font-medium">
                          🚩 Primera parada
                        </p>
                      )}
                      {detalle.orden === detalles.length && (
                        <p className="text-xs text-red-600 mt-1 font-medium">
                          🏁 Última parada
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mt-3">
                    {detalle.pedido?.peso_kg && (
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium text-gray-600">⚖️ Peso:</span>
                        <p className="font-bold">{detalle.pedido.peso_kg} kg</p>
                      </div>
                    )}
                    {detalle.pedido?.volumen_m3 && (
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium text-gray-600">📦 Volumen:</span>
                        <p className="font-bold">{detalle.pedido.volumen_m3} m³</p>
                      </div>
                    )}
                    {detalle.pedido?.prioridad && (
                      <div className="bg-gray-50 p-2 rounded">
                        <span className="font-medium text-gray-600">⚡ Prioridad:</span>
                        <p className={`font-bold ${
                          detalle.pedido.prioridad === 'alta' ? 'text-red-600' :
                          detalle.pedido.prioridad === 'normal' ? 'text-blue-600' :
                          'text-gray-600'
                        }`}>
                          {detalle.pedido.prioridad}
                        </p>
                      </div>
                    )}
                    <div className="bg-gray-50 p-2 rounded">
                      <span className="font-medium text-gray-600">🔢 Orden:</span>
                      <p className="font-bold">{detalle.orden} de {detalles.length}</p>
                    </div>
                  </div>

                  {detalle.hora_entrega && (
                    <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-800">
                        <span className="font-medium">✅ Entregado el:</span>{' '}
                        {format(new Date(detalle.hora_entrega), "dd/MM/yyyy 'a las' HH:mm", {
                          locale: es,
                        })}
                      </p>
                    </div>
                  )}

                  {detalle.observaciones && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">💬 Observaciones:</span>{' '}
                        {detalle.observaciones}
                      </p>
                    </div>
                  )}

                  {detalle.pedido?.notas && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                      <p className="text-xs text-yellow-800">
                        <span className="font-medium">📝 Notas del pedido:</span>{' '}
                        {detalle.pedido.notas}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Resumen Final */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <h3 className="font-bold text-lg mb-3">📊 Resumen de la Ruta</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-600">Total Pedidos:</p>
            <p className="text-2xl font-bold text-blue-600">{detalles.length}</p>
          </div>
          <div>
            <p className="text-gray-600">Entregados:</p>
            <p className="text-2xl font-bold text-green-600">
              {detalles.filter(d => d.estado === 'entregado').length}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Pendientes:</p>
            <p className="text-2xl font-bold text-yellow-600">
              {detalles.filter(d => d.estado === 'pendiente').length}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Cancelados:</p>
            <p className="text-2xl font-bold text-red-600">
              {detalles.filter(d => d.estado === 'cancelado').length}
            </p>
          </div>
        </div>

        {hoja.estado === 'completada' && (
          <div className="mt-4 p-3 bg-green-100 rounded-lg border-2 border-green-300">
            <p className="text-center font-bold text-green-800">
              🎉 ¡Ruta completada exitosamente!
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
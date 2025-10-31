'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { HojaRuta, DetalleRuta } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export default function ChoferPage() {
  const [hojaActual, setHojaActual] = useState<HojaRuta | null>(null);
  const [detalles, setDetalles] = useState<DetalleRuta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHojaActual();
  }, []);

  const fetchHojaActual = async () => {
    try {
      const hoy = new Date().toISOString().split('T')[0];
      
      const { data: hojaData } = await supabase
        .from('hojas_ruta')
        .select('*, vehiculo:vehiculos(*), chofer:choferes(*)')
        .eq('fecha', hoy)
        .in('estado', ['pendiente', 'en_curso'])
        .single();

      if (hojaData) {
        setHojaActual(hojaData);
        
        const { data: detallesData } = await supabase
          .from('detalle_ruta')
          .select('*, pedido:pedidos(*, cliente:clientes(*))')
          .eq('hoja_ruta_id', hojaData.id)
          .order('orden');

        setDetalles(detallesData || []);
      }
    } catch (error) {
      console.error('Error fetching hoja:', error);
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstado = async (
    detalleId: string,
    nuevoEstado: 'entregado' | 'cancelado'
  ) => {
    try {
      const { error } = await supabase
        .from('detalle_ruta')
        .update({
          estado: nuevoEstado,
          hora_entrega: new Date().toISOString(),
        })
        .eq('id', detalleId);

      if (error) throw error;
      
      fetchHojaActual();
    } catch (error) {
      console.error('Error updating estado:', error);
      alert('Error al actualizar el estado');
    }
  };

  if (loading) return <p className="p-8">Cargando...</p>;
  if (!hojaActual) return <p className="p-8">No hay hoja de ruta asignada para hoy</p>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Mi Hoja de Ruta</h1>
      
      <Card className="mb-6">
        <h2 className="font-bold text-lg">Información</h2>
        <p>Vehículo: {hojaActual.vehiculo?.patente}</p>
        <p>Distancia Total: {hojaActual.distancia_total_km?.toFixed(2)} km</p>
        <p>Entregas: {detalles.length}</p>
      </Card>

      <div className="space-y-4">
        {detalles.map((detalle, index) => (
          <Card key={detalle.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold">
                  #{index + 1} - {detalle.pedido?.cliente?.nombre}
                </h3>
                <p className="text-sm text-gray-600">
                  {detalle.pedido?.cliente?.direccion}
                </p>
                <p className="text-sm text-gray-600">
                  {detalle.pedido?.cliente?.localidad}
                </p>
                <p className="text-sm mt-2">
                  Estado: <span className="font-semibold">{detalle.estado}</span>
                </p>
              </div>
              
              {detalle.estado === 'pendiente' && (
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    onClick={() => actualizarEstado(detalle.id, 'entregado')}
                  >
                    Entregado
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => actualizarEstado(detalle.id, 'cancelado')}
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
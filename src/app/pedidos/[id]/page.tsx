'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Pedido } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function PedidoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchPedido(params.id as string);
    }
  }, [params.id]);

  const fetchPedido = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select(`
          *,
          cliente:clientes(*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setPedido(data);
    } catch (error) {
      console.error('Error fetching pedido:', error);
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstado = async (nuevoEstado: string) => {
    if (!pedido) return;

    try {
      const { error } = await supabase
        .from('pedidos')
        .update({ estado: nuevoEstado })
        .eq('id', pedido.id);

      if (error) throw error;
      fetchPedido(params.id as string);
    } catch (error) {
      console.error('Error updating estado:', error);
      alert('Error al actualizar el estado');
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <p>Cargando detalles...</p>
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="p-8">
        <p>Pedido no encontrado</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:underline"
      >
        ← Volver
      </button>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Detalle del Pedido</h1>
          <p className="text-gray-600">ID: {pedido.id.slice(0, 8)}...</p>
        </div>
        <span
          className={`px-3 py-1 rounded text-sm font-medium ${
            pedido.estado === 'pendiente'
              ? 'bg-yellow-100 text-yellow-800'
              : pedido.estado === 'asignado'
              ? 'bg-blue-100 text-blue-800'
              : pedido.estado === 'en_transito'
              ? 'bg-purple-100 text-purple-800'
              : pedido.estado === 'entregado'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {pedido.estado.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card title="Información del Cliente">
          <p className="font-bold text-lg mb-2">{pedido.cliente?.nombre}</p>
          <p className="text-sm mb-1">
            <span className="font-medium">ID Cliente:</span>{' '}
            {pedido.cliente?.id_cliente}
          </p>
          <p className="text-sm mb-1">
            <span className="font-medium">Dirección:</span>{' '}
            {pedido.cliente?.direccion}
          </p>
          <p className="text-sm mb-1">
            <span className="font-medium">Localidad:</span>{' '}
            {pedido.cliente?.localidad}
          </p>
          {pedido.cliente?.telefono && (
            <p className="text-sm">
              <span className="font-medium">Teléfono:</span>{' '}
              {pedido.cliente.telefono}
            </p>
          )}
        </Card>

        <Card title="Detalles del Pedido">
          <p className="text-sm mb-2">
            <span className="font-medium">Fecha:</span>{' '}
            {format(new Date(pedido.fecha_pedido), 'dd/MM/yyyy', {
              locale: es,
            })}
          </p>
          <p className="text-sm mb-2">
            <span className="font-medium">Prioridad:</span>{' '}
            <span
              className={`px-2 py-1 rounded text-xs font-medium ${
                pedido.prioridad === 'alta'
                  ? 'bg-red-100 text-red-800'
                  : pedido.prioridad === 'normal'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {pedido.prioridad}
            </span>
          </p>
          {pedido.peso_kg && (
            <p className="text-sm mb-2">
              <span className="font-medium">Peso:</span> {pedido.peso_kg} kg
            </p>
          )}
          {pedido.volumen_m3 && (
            <p className="text-sm mb-2">
              <span className="font-medium">Volumen:</span> {pedido.volumen_m3} m³
            </p>
          )}
        </Card>
      </div>

      {pedido.notas && (
        <Card title="Notas / Observaciones" className="mb-6">
          <p className="text-gray-700">{pedido.notas}</p>
        </Card>
      )}

      <Card title="Cambiar Estado">
        <div className="flex flex-wrap gap-2">
          {pedido.estado !== 'pendiente' && (
            <Button
              variant="secondary"
              onClick={() => cambiarEstado('pendiente')}
            >
              Marcar como Pendiente
            </Button>
          )}
          {pedido.estado !== 'cancelado' && (
            <Button variant="danger" onClick={() => cambiarEstado('cancelado')}>
              Cancelar Pedido
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
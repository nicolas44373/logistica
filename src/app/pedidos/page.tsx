'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Pedido } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroFecha, setFiltroFecha] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchPedidos();
  }, [filtroEstado, filtroFecha]);

  const fetchPedidos = async () => {
    try {
      let query = supabase
        .from('pedidos')
        .select(`
          *,
          cliente:clientes(*)
        `)
        .order('created_at', { ascending: false });

      if (filtroFecha) {
        query = query.eq('fecha_pedido', filtroFecha);
      }

      if (filtroEstado !== 'todos') {
        query = query.eq('estado', filtroEstado);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPedidos(data || []);
    } catch (error) {
      console.error('Error fetching pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const eliminarPedido = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) return;

    try {
      const { error } = await supabase.from('pedidos').delete().eq('id', id);

      if (error) throw error;
      fetchPedidos();
    } catch (error) {
      console.error('Error deleting pedido:', error);
      alert('Error al eliminar el pedido');
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      asignado: 'bg-blue-100 text-blue-800',
      en_transito: 'bg-purple-100 text-purple-800',
      entregado: 'bg-green-100 text-green-800',
      cancelado: 'bg-red-100 text-red-800',
    };
    return badges[estado as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  const getPrioridadBadge = (prioridad: string) => {
    const badges = {
      alta: 'bg-red-100 text-red-800',
      normal: 'bg-blue-100 text-blue-800',
      baja: 'bg-gray-100 text-gray-800',
    };
    return badges[prioridad as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-8">
        <p>Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Pedidos</h1>
        <Link href="/pedidos/nuevo">
          <Button>+ Nuevo Pedido</Button>
        </Link>
      </div>

      {/* Filtros */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Fecha</label>
            <input
              type="date"
              value={filtroFecha}
              onChange={(e) => setFiltroFecha(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Estado</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="todos">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="asignado">Asignado</option>
              <option value="en_transito">En Tránsito</option>
              <option value="entregado">Entregado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Resumen */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-600">Total</p>
          <p className="text-2xl font-bold">{pedidos.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Pendientes</p>
          <p className="text-2xl font-bold text-yellow-600">
            {pedidos.filter((p) => p.estado === 'pendiente').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Asignados</p>
          <p className="text-2xl font-bold text-blue-600">
            {pedidos.filter((p) => p.estado === 'asignado').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">En Tránsito</p>
          <p className="text-2xl font-bold text-purple-600">
            {pedidos.filter((p) => p.estado === 'en_transito').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Entregados</p>
          <p className="text-2xl font-bold text-green-600">
            {pedidos.filter((p) => p.estado === 'entregado').length}
          </p>
        </Card>
      </div>

      {/* Lista de Pedidos */}
      {pedidos.length === 0 ? (
        <Card>
          <p className="text-gray-600 text-center py-8">
            No hay pedidos para la fecha y filtros seleccionados.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {pedidos.map((pedido) => (
            <Card key={pedido.id}>
              <div className="flex items-start justify-between">
                <div className="flex-grow">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="flex-grow">
                      <h3 className="font-bold text-lg">
                        {pedido.cliente?.nombre}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {pedido.cliente?.direccion}
                      </p>
                      <p className="text-sm text-gray-600">
                        {pedido.cliente?.localidad}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getEstadoBadge(
                          pedido.estado
                        )}`}
                      >
                        {pedido.estado.replace('_', ' ')}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getPrioridadBadge(
                          pedido.prioridad
                        )}`}
                      >
                        {pedido.prioridad}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Fecha:</span>{' '}
                      {format(new Date(pedido.fecha_pedido), 'dd/MM/yyyy', {
                        locale: es,
                      })}
                    </div>
                    {pedido.peso_kg && (
                      <div>
                        <span className="font-medium">Peso:</span> {pedido.peso_kg} kg
                      </div>
                    )}
                    {pedido.volumen_m3 && (
                      <div>
                        <span className="font-medium">Volumen:</span> {pedido.volumen_m3} m³
                      </div>
                    )}
                    <div>
                      <span className="font-medium">ID Cliente:</span>{' '}
                      {pedido.cliente?.id_cliente}
                    </div>
                  </div>

                  {pedido.notas && (
                    <div className="mt-2 text-sm">
                      <span className="font-medium">Notas:</span>{' '}
                      <span className="text-gray-700">{pedido.notas}</span>
                    </div>
                  )}
                </div>

                <div className="ml-4 flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => (window.location.href = `/pedidos/${pedido.id}`)}
                  >
                    Ver
                  </Button>
                  {pedido.estado === 'pendiente' && (
                    <Button
                      variant="danger"
                      onClick={() => eliminarPedido(pedido.id)}
                    >
                      Eliminar
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
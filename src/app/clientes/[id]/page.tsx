'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Cliente, Pedido } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function ClienteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    localidad: '',
    telefono: '',
    email: '',
  });

  useEffect(() => {
    if (params.id) {
      fetchCliente(params.id as string);
      fetchPedidosCliente(params.id as string);
    }
  }, [params.id]);

  const fetchCliente = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setCliente(data);
      setFormData({
        nombre: data.nombre || '',
        direccion: data.direccion || '',
        localidad: data.localidad || '',
        telefono: data.telefono || '',
        email: data.email || '',
      });
    } catch (error) {
      console.error('Error fetching cliente:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPedidosCliente = async (clienteId: string) => {
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .eq('cliente_id', clienteId)
        .order('fecha_pedido', { ascending: false });

      if (error) throw error;
      setPedidos(data || []);
    } catch (error) {
      console.error('Error fetching pedidos:', error);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente) return;

    try {
      const { error } = await supabase
        .from('clientes')
        .update({
          nombre: formData.nombre,
          direccion: formData.direccion,
          localidad: formData.localidad,
          telefono: formData.telefono || null,
          email: formData.email || null,
        })
        .eq('id', cliente.id);

      if (error) throw error;

      alert('Cliente actualizado exitosamente');
      setEditMode(false);
      fetchCliente(params.id as string);
    } catch (error) {
      console.error('Error updating cliente:', error);
      alert('Error al actualizar el cliente');
    }
  };

  const handleDelete = async () => {
    if (!cliente) return;

    if (pedidos.length > 0) {
      alert('No se puede eliminar un cliente con pedidos asociados');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar a ${cliente.nombre}?`)) return;

    try {
      const { error } = await supabase
        .from('clientes')
        .delete()
        .eq('id', cliente.id);

      if (error) throw error;

      alert('Cliente eliminado exitosamente');
      router.push('/clientes');
    } catch (error) {
      console.error('Error deleting cliente:', error);
      alert('Error al eliminar el cliente');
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

  if (loading) {
    return (
      <div className="p-8">
        <p>Cargando detalles...</p>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="p-8">
        <p>Cliente no encontrado</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:underline"
      >
        ← Volver a Clientes
      </button>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{cliente.nombre}</h1>
          <p className="text-gray-600">ID Cliente: {cliente.id_cliente}</p>
        </div>
        <div className="flex gap-2">
          {!editMode ? (
            <>
              <Button onClick={() => setEditMode(true)}>Editar</Button>
              <Button variant="danger" onClick={handleDelete}>
                Eliminar
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setEditMode(false)}>
              Cancelar
            </Button>
          )}
        </div>
      </div>

      {/* Información del Cliente */}
      {!editMode ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card title="Información de Contacto">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-600">Nombre</p>
                <p className="text-lg">{cliente.nombre}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">ID Cliente</p>
                <p className="text-lg">{cliente.id_cliente}</p>
              </div>
              {cliente.telefono && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Teléfono</p>
                  <p className="text-lg">{cliente.telefono}</p>
                </div>
              )}
              {cliente.email && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Email</p>
                  <p className="text-lg">{cliente.email}</p>
                </div>
              )}
            </div>
          </Card>

          <Card title="Dirección">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-600">Dirección</p>
                <p className="text-lg">{cliente.direccion}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Localidad</p>
                <p className="text-lg">{cliente.localidad}</p>
              </div>
              {cliente.latitud && cliente.longitud && (
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Coordenadas
                  </p>
                  <p className="text-sm text-green-600">
                    ✓ Geocodificado: {cliente.latitud.toFixed(6)},{' '}
                    {cliente.longitud.toFixed(6)}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      ) : (
        <Card title="Editar Cliente" className="mb-6">
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nombre"
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({ ...formData, nombre: e.target.value })
                }
                required
              />

              <Input
                label="Teléfono"
                value={formData.telefono}
                onChange={(e) =>
                  setFormData({ ...formData, telefono: e.target.value })
                }
                placeholder="Ej: +54 381 123-4567"
              />

              <Input
                label="Dirección"
                value={formData.direccion}
                onChange={(e) =>
                  setFormData({ ...formData, direccion: e.target.value })
                }
                required
              />

              <Input
                label="Localidad"
                value={formData.localidad}
                onChange={(e) =>
                  setFormData({ ...formData, localidad: e.target.value })
                }
                required
              />

              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="cliente@ejemplo.com"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit">Guardar Cambios</Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditMode(false)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-600">Total Pedidos</p>
          <p className="text-3xl font-bold">{pedidos.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Entregados</p>
          <p className="text-3xl font-bold text-green-600">
            {pedidos.filter((p) => p.estado === 'entregado').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Pendientes</p>
          <p className="text-3xl font-bold text-yellow-600">
            {pedidos.filter((p) => p.estado === 'pendiente').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Cancelados</p>
          <p className="text-3xl font-bold text-red-600">
            {pedidos.filter((p) => p.estado === 'cancelado').length}
          </p>
        </Card>
      </div>

      {/* Historial de Pedidos */}
      <Card title="Historial de Pedidos">
        {pedidos.length === 0 ? (
          <p className="text-gray-600 text-center py-8">
            Este cliente no tiene pedidos registrados.
          </p>
        ) : (
          <div className="space-y-3">
            {pedidos.map((pedido) => (
              <div
                key={pedido.id}
                onClick={() => router.push(`/pedidos/${pedido.id}`)}
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-semibold">
                        {format(new Date(pedido.fecha_pedido), 'dd/MM/yyyy', {
                          locale: es,
                        })}
                      </p>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getEstadoBadge(
                          pedido.estado
                        )}`}
                      >
                        {pedido.estado.replace('_', ' ')}
                      </span>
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
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600">
                      {pedido.peso_kg && (
                        <div>
                          <span className="font-medium">Peso:</span> {pedido.peso_kg} kg
                        </div>
                      )}
                      {pedido.volumen_m3 && (
                        <div>
                          <span className="font-medium">Volumen:</span>{' '}
                          {pedido.volumen_m3} m³
                        </div>
                      )}
                      <div>
                        <span className="font-medium">ID:</span>{' '}
                        {pedido.id.slice(0, 8)}...
                      </div>
                    </div>

                    {pedido.notas && (
                      <p className="mt-2 text-sm text-gray-700">
                        <span className="font-medium">Notas:</span> {pedido.notas}
                      </p>
                    )}
                  </div>

                  <Button variant="secondary" size="sm">
                    Ver Detalle →
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Botón para crear nuevo pedido */}
      <div className="mt-6 text-center">
        <Button
          onClick={() =>
            router.push(`/pedidos/nuevo?cliente_id=${cliente.id}`)
          }
        >
          + Crear Nuevo Pedido para este Cliente
        </Button>
      </div>
    </div>
  );
}
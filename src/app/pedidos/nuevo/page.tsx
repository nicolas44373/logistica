'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Cliente } from '@/lib/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useRouter } from 'next/navigation';

export default function NuevoPedidoPage() {
  const router = useRouter();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    cliente_id: '',
    fecha_pedido: new Date().toISOString().split('T')[0],
    peso_kg: '',
    volumen_m3: '',
    prioridad: 'normal',
    notas: '',
  });

  useEffect(() => {
    fetchClientes();
  }, []);

  const fetchClientes = async () => {
    try {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('nombre');

      if (error) throw error;
      setClientes(data || []);
    } catch (error) {
      console.error('Error fetching clientes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.cliente_id) {
      alert('Por favor selecciona un cliente');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('pedidos').insert({
        cliente_id: formData.cliente_id,
        fecha_pedido: formData.fecha_pedido,
        peso_kg: formData.peso_kg ? parseFloat(formData.peso_kg) : null,
        volumen_m3: formData.volumen_m3 ? parseFloat(formData.volumen_m3) : null,
        prioridad: formData.prioridad,
        notas: formData.notas || null,
        estado: 'pendiente',
      });

      if (error) throw error;

      alert('¡Pedido creado exitosamente!');
      router.push('/pedidos');
    } catch (error) {
      console.error('Error creating pedido:', error);
      alert('Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  const clientesFiltrados = clientes.filter(
    (c) =>
      c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id_cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.localidad.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const clienteSeleccionado = clientes.find((c) => c.id === formData.cliente_id);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:underline"
      >
        ← Volver
      </button>

      <h1 className="text-3xl font-bold mb-6">Nuevo Pedido</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Selección de Cliente */}
        <Card title="Cliente">
          <div className="mb-4">
            <Input
              label="Buscar cliente"
              placeholder="Nombre, ID o localidad..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="max-h-60 overflow-y-auto border rounded-lg">
            {clientesFiltrados.length === 0 ? (
              <p className="p-4 text-gray-600 text-center">
                No se encontraron clientes
              </p>
            ) : (
              clientesFiltrados.map((cliente) => (
                <div
                  key={cliente.id}
                  onClick={() =>
                    setFormData({ ...formData, cliente_id: cliente.id })
                  }
                  className={`p-3 border-b cursor-pointer hover:bg-gray-50 ${
                    formData.cliente_id === cliente.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{cliente.nombre}</p>
                      <p className="text-sm text-gray-600">
                        ID: {cliente.id_cliente}
                      </p>
                      <p className="text-sm text-gray-600">
                        {cliente.direccion}, {cliente.localidad}
                      </p>
                    </div>
                    {formData.cliente_id === cliente.id && (
                      <span className="text-green-600 font-bold">✓</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {clienteSeleccionado && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="font-semibold text-green-800">
                Cliente seleccionado:
              </p>
              <p className="text-sm">{clienteSeleccionado.nombre}</p>
              <p className="text-sm text-gray-600">
                {clienteSeleccionado.direccion}, {clienteSeleccionado.localidad}
              </p>
            </div>
          )}
        </Card>

        {/* Detalles del Pedido */}
        <Card title="Detalles del Pedido">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Fecha del Pedido"
              type="date"
              value={formData.fecha_pedido}
              onChange={(e) =>
                setFormData({ ...formData, fecha_pedido: e.target.value })
              }
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prioridad
              </label>
              <select
                value={formData.prioridad}
                onChange={(e) =>
                  setFormData({ ...formData, prioridad: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="baja">Baja</option>
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
              </select>
            </div>

            <Input
              label="Peso (kg)"
              type="number"
              step="0.01"
              placeholder="Ej: 50"
              value={formData.peso_kg}
              onChange={(e) =>
                setFormData({ ...formData, peso_kg: e.target.value })
              }
            />

            <Input
              label="Volumen (m³)"
              type="number"
              step="0.01"
              placeholder="Ej: 2.5"
              value={formData.volumen_m3}
              onChange={(e) =>
                setFormData({ ...formData, volumen_m3: e.target.value })
              }
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notas / Observaciones
            </label>
            <textarea
              value={formData.notas}
              onChange={(e) =>
                setFormData({ ...formData, notas: e.target.value })
              }
              rows={4}
              placeholder="Información adicional sobre el pedido..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </Card>

        {/* Botones */}
        <div className="flex gap-4">
          <Button type="submit" disabled={loading || !formData.cliente_id}>
            {loading ? 'Creando...' : 'Crear Pedido'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.back()}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  );
}
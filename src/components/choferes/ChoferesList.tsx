'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Chofer } from '@/lib/types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import Link from 'next/link';

export const ChoferesList: React.FC = () => {
  const [choferes, setChoferes] = useState<Chofer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChoferes();
  }, []);

  const fetchChoferes = async () => {
    try {
      const { data, error } = await supabase
        .from('choferes')
        .select('*, vehiculo:vehiculos(*)')
        .order('nombre');

      if (error) throw error;
      setChoferes(data || []);
    } catch (error) {
      console.error('Error fetching choferes:', error);
    } finally {
      setLoading(false);
    }
  };

  const eliminarChofer = async (id: string, nombre: string) => {
    if (!confirm(`¿Estás seguro de eliminar a ${nombre}?`)) return;

    try {
      const { error } = await supabase.from('choferes').delete().eq('id', id);

      if (error) throw error;
      alert('Chofer eliminado exitosamente');
      fetchChoferes();
    } catch (error) {
      console.error('Error deleting chofer:', error);
      alert('Error al eliminar el chofer');
    }
  };

  if (loading) return <p>Cargando choferes...</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {choferes.map((chofer) => (
        <Card key={chofer.id}>
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-bold text-lg">{chofer.nombre}</h4>
              <p className="text-sm text-gray-600">DNI: {chofer.dni}</p>
            </div>
            {chofer.vehiculo_id && (
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                Asignado
              </span>
            )}
          </div>

          {chofer.telefono && (
            <p className="text-sm mb-1">
              <span className="font-medium">Tel:</span> {chofer.telefono}
            </p>
          )}

          <p className="text-sm mb-2">
            <span className="font-medium">Licencia:</span> {chofer.licencia}
          </p>

          {chofer.vehiculo_id && (
            <p className="text-sm mb-3 bg-blue-50 p-2 rounded">
              <span className="font-medium">Vehículo:</span>{' '}
              {(chofer as any).vehiculo?.patente} - {(chofer as any).vehiculo?.modelo}
            </p>
          )}

          <div className="flex gap-2 mt-4">
            <Link href={`/choferes/${chofer.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">
                Ver Detalle
              </Button>
            </Link>
            <Button
              variant="danger"
              onClick={() => eliminarChofer(chofer.id, chofer.nombre)}
            >
              Eliminar
            </Button>
          </div>
        </Card>
      ))}

      {choferes.length === 0 && (
        <Card className="col-span-full">
          <p className="text-gray-600 text-center py-8">
            No hay choferes registrados todavía.
          </p>
        </Card>
      )}
    </div>
  );
};
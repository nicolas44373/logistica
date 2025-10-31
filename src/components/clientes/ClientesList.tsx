'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Cliente } from '@/lib/types';
import { Card } from '../ui/Card';

export const ClientesList: React.FC = () => {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Cargando clientes...</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {clientes.map((cliente) => (
        <Card key={cliente.id}>
          <h4 className="font-bold text-lg">{cliente.nombre}</h4>
          <p className="text-sm text-gray-600">ID: {cliente.id_cliente}</p>
          <p className="text-sm mt-2">{cliente.direccion}</p>
          <p className="text-sm">{cliente.localidad}</p>
          {cliente.latitud && cliente.longitud && (
            <p className="text-xs text-green-600 mt-2">✓ Geocodificado</p>
          )}
        </Card>
      ))}
    </div>
  );
};
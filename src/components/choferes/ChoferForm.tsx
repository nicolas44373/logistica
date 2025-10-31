'use client';

import React, { useState, useEffect } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { supabase } from '@/lib/supabase/client';
import { Vehiculo } from '@/lib/types';

interface ChoferFormProps {
  onSuccess?: () => void;
  choferId?: string;
}

export const ChoferForm: React.FC<ChoferFormProps> = ({ onSuccess, choferId }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    dni: '',
    telefono: '',
    licencia: '',
    vehiculo_id: '',
  });
  const [vehiculos, setVehiculos] = useState<Vehiculo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVehiculos();
    if (choferId) {
      fetchChofer(choferId);
    }
  }, [choferId]);

  const fetchVehiculos = async () => {
    try {
      const { data, error } = await supabase
        .from('vehiculos')
        .select('*')
        .order('patente');

      if (error) throw error;
      setVehiculos(data || []);
    } catch (error) {
      console.error('Error fetching vehiculos:', error);
    }
  };

  const fetchChofer = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('choferes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setFormData({
        nombre: data.nombre || '',
        dni: data.dni || '',
        telefono: data.telefono || '',
        licencia: data.licencia || '',
        vehiculo_id: data.vehiculo_id || '',
      });
    } catch (error) {
      console.error('Error fetching chofer:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const choferData = {
        nombre: formData.nombre,
        dni: formData.dni,
        telefono: formData.telefono || null,
        licencia: formData.licencia,
        vehiculo_id: formData.vehiculo_id || null,
      };

      if (choferId) {
        // Actualizar
        const { error } = await supabase
          .from('choferes')
          .update(choferData)
          .eq('id', choferId);

        if (error) throw error;
        alert('Chofer actualizado exitosamente');
      } else {
        // Crear
        const { error } = await supabase.from('choferes').insert(choferData);

        if (error) throw error;
        alert('Chofer creado exitosamente');
      }

      setFormData({
        nombre: '',
        dni: '',
        telefono: '',
        licencia: '',
        vehiculo_id: '',
      });
      
      onSuccess?.();
    } catch (error: any) {
      console.error('Error saving chofer:', error);
      if (error.message?.includes('duplicate')) {
        alert('Ya existe un chofer con ese DNI');
      } else {
        alert('Error al guardar el chofer');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nombre Completo"
        value={formData.nombre}
        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
        required
        placeholder="Juan Pérez"
      />

      <Input
        label="DNI"
        value={formData.dni}
        onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
        required
        placeholder="12345678"
        maxLength={8}
      />

      <Input
        label="Teléfono"
        value={formData.telefono}
        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
        placeholder="+54 381 123-4567"
      />

      <Input
        label="Número de Licencia"
        value={formData.licencia}
        onChange={(e) => setFormData({ ...formData, licencia: e.target.value })}
        required
        placeholder="A1234567"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Vehículo Asignado (Opcional)
        </label>
        <select
          value={formData.vehiculo_id}
          onChange={(e) => setFormData({ ...formData, vehiculo_id: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sin asignar</option>
          {vehiculos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.patente} - {v.modelo}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Guardando...' : choferId ? 'Actualizar Chofer' : 'Crear Chofer'}
      </Button>
    </form>
  );
};
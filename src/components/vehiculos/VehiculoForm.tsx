'use client';

import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { supabase } from '@/lib/supabase/client';

interface VehiculoFormProps {
  onSuccess?: () => void;
}

export const VehiculoForm: React.FC<VehiculoFormProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    patente: '',
    modelo: '',
    capacidad_kg: '',
    capacidad_m3: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('vehiculos').insert({
        patente: formData.patente.toUpperCase(),
        modelo: formData.modelo,
        capacidad_kg: parseFloat(formData.capacidad_kg),
        capacidad_m3: formData.capacidad_m3 ? parseFloat(formData.capacidad_m3) : null,
        estado: 'disponible',
      });

      if (error) throw error;

      setFormData({ patente: '', modelo: '', capacidad_kg: '', capacidad_m3: '' });
      onSuccess?.();
    } catch (error) {
      console.error('Error creating vehiculo:', error);
      alert('Error al crear el vehículo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Patente"
        value={formData.patente}
        onChange={(e) => setFormData({ ...formData, patente: e.target.value })}
        required
        placeholder="ABC123"
      />
      
      <Input
        label="Modelo"
        value={formData.modelo}
        onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
        required
        placeholder="Ford Ranger"
      />
      
      <Input
        label="Capacidad de Carga (kg)"
        type="number"
        step="0.01"
        value={formData.capacidad_kg}
        onChange={(e) => setFormData({ ...formData, capacidad_kg: e.target.value })}
        required
        placeholder="1000"
      />
      
      <Input
        label="Capacidad Volumétrica (m³)"
        type="number"
        step="0.01"
        value={formData.capacidad_m3}
        onChange={(e) => setFormData({ ...formData, capacidad_m3: e.target.value })}
        placeholder="10"
      />
      
      <Button type="submit" disabled={loading}>
        {loading ? 'Creando...' : 'Crear Vehículo'}
      </Button>
    </form>
  );
};
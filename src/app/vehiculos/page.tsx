'use client';

import { useState } from 'react';
import { VehiculoForm } from '@/components/vehiculos/VehiculoForm';
import { Card } from '@/components/ui/Card';

export default function VehiculosPage() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Gestión de Vehículos</h1>
      
      <div className="max-w-md">
        <Card title="Agregar Vehículo">
          <VehiculoForm onSuccess={() => setRefresh(refresh + 1)} />
        </Card>
      </div>
    </div>
  );
}
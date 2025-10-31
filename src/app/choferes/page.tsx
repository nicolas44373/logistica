'use client';

import React, { useState } from 'react';
import { ChoferForm } from '@/components/choferes/ChoferForm';
import { ChoferesList } from '@/components/choferes/ChoferesList';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function ChoferesPage() {
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const handleSuccess = () => {
    setShowForm(false);
    setRefresh(refresh + 1);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Choferes</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Ver Lista' : '+ Nuevo Chofer'}
        </Button>
      </div>

      {showForm ? (
        <div className="max-w-2xl mx-auto">
          <Card title="Agregar Chofer">
            <ChoferForm onSuccess={handleSuccess} />
          </Card>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-4">Lista de Choferes</h2>
          <ChoferesList key={refresh} />
        </>
      )}
    </div>
  );
}
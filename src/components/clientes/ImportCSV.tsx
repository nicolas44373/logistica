'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { supabase } from '@/lib/supabase/client';
import { parseClientesCSV } from '@/lib/utils/csv-parser';
import { geocodeAddress } from '@/lib/utils/geocoding';

export const ImportCSV: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setMessage('');
    }
  };

  const handleImport = async () => {
    if (!file) {
      setMessage('Por favor selecciona un archivo CSV');
      return;
    }

    setLoading(true);
    setMessage('Procesando...');

    try {
      const clientes = await parseClientesCSV(file);
      
      let imported = 0;
      let errors = 0;

      for (const cliente of clientes) {
        try {
          // Geocodificar dirección
          const coords = await geocodeAddress(cliente.direccion, cliente.localidad);
          
          const { error } = await supabase.from('clientes').insert({
            id_cliente: cliente.id_cliente,
            nombre: cliente.nombre,
            direccion: cliente.direccion,
            localidad: cliente.localidad,
            latitud: coords?.lat,
            longitud: coords?.lng,
          });

          if (error) {
            console.error('Error inserting:', error);
            errors++;
          } else {
            imported++;
          }
        } catch (err) {
          console.error('Error processing client:', err);
          errors++;
        }
      }

      setMessage(`✓ Importados: ${imported} | Errores: ${errors}`);
      setFile(null);
    } catch (error) {
      console.error('Error importing CSV:', error);
      setMessage('Error al importar el archivo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Importar Clientes desde CSV</h3>
      <p className="text-sm text-gray-600 mb-4">
        El CSV debe tener las columnas: id_cliente, nombre, direccion, localidad
      </p>
      
      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="mb-4"
      />
      
      {file && <p className="text-sm mb-4">Archivo: {file.name}</p>}
      
      <Button onClick={handleImport} disabled={loading || !file}>
        {loading ? 'Importando...' : 'Importar Clientes'}
      </Button>
      
      {message && (
        <p className={`mt-4 text-sm ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
};
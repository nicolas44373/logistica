'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { HojaRuta } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function HojasRutaPage() {
  const [hojas, setHojas] = useState<HojaRuta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHojas();
  }, []);

  const fetchHojas = async () => {
    try {
      const { data, error } = await supabase
        .from('hojas_ruta')
        .select(`
          *,
          vehiculo:vehiculos(*),
          chofer:choferes(*)
        `)
        .order('fecha', { ascending: false })
        .limit(20);

      if (error) throw error;
      setHojas(data || []);
    } catch (error) {
      console.error('Error fetching hojas de ruta:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoBadge = (estado: string) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      en_curso: 'bg-blue-100 text-blue-800',
      completada: 'bg-green-100 text-green-800',
      cancelada: 'bg-red-100 text-red-800',
    };
    return badges[estado as keyof typeof badges] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-8">
        <p>Cargando hojas de ruta...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Hojas de Ruta</h1>
        <Link
          href="/hojas-ruta/generar"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Generar Nueva Ruta
        </Link>
      </div>

      {hojas.length === 0 ? (
        <Card>
          <p className="text-gray-600 text-center py-8">
            No hay hojas de ruta creadas todavía.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hojas.map((hoja) => (
            <Link key={hoja.id} href={`/hojas-ruta/${hoja.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">
                      {format(new Date(hoja.fecha), 'dd/MM/yyyy', { locale: es })}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {hoja.vehiculo?.patente} - {hoja.vehiculo?.modelo}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${getEstadoBadge(
                      hoja.estado
                    )}`}
                  >
                    {hoja.estado.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Chofer:</span> {hoja.chofer?.nombre}
                  </p>
                  {hoja.distancia_total_km && (
                    <p>
                      <span className="font-medium">Distancia:</span>{' '}
                      {hoja.distancia_total_km.toFixed(2)} km
                    </p>
                  )}
                  {hoja.tiempo_estimado_min && (
                    <p>
                      <span className="font-medium">Tiempo estimado:</span>{' '}
                      {Math.floor(hoja.tiempo_estimado_min / 60)}h{' '}
                      {hoja.tiempo_estimado_min % 60}m
                    </p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
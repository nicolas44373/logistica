'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Chofer, HojaRuta } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChoferForm } from '@/components/choferes/ChoferForm';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';

export default function ChoferDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [chofer, setChofer] = useState<Chofer | null>(null);
  const [hojasRuta, setHojasRuta] = useState<HojaRuta[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchChofer(params.id as string);
      fetchHojasRuta(params.id as string);
    }
  }, [params.id]);

  const fetchChofer = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('choferes')
        .select('*, vehiculo:vehiculos(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      setChofer(data);
    } catch (error) {
      console.error('Error fetching chofer:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchHojasRuta = async (choferId: string) => {
    try {
      const { data, error } = await supabase
        .from('hojas_ruta')
        .select('*, vehiculo:vehiculos(*)')
        .eq('chofer_id', choferId)
        .order('fecha', { ascending: false })
        .limit(10);

      if (error) throw error;
      setHojasRuta(data || []);
    } catch (error) {
      console.error('Error fetching hojas de ruta:', error);
    }
  };

  const handleDelete = async () => {
    if (!chofer) return;

    if (hojasRuta.length > 0) {
      alert('No se puede eliminar un chofer con hojas de ruta asignadas');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar a ${chofer.nombre}?`)) return;

    try {
      const { error } = await supabase
        .from('choferes')
        .delete()
        .eq('id', chofer.id);

      if (error) throw error;

      alert('Chofer eliminado exitosamente');
      router.push('/choferes');
    } catch (error) {
      console.error('Error deleting chofer:', error);
      alert('Error al eliminar el chofer');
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
        <p>Cargando detalles...</p>
      </div>
    );
  }

  if (!chofer) {
    return (
      <div className="p-8">
        <p>Chofer no encontrado</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <button
        onClick={() => router.back()}
        className="mb-4 text-blue-600 hover:underline"
      >
        ← Volver a Choferes
      </button>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{chofer.nombre}</h1>
          <p className="text-gray-600">DNI: {chofer.dni}</p>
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

      {!editMode ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card title="Información Personal">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-600">Nombre</p>
                <p className="text-lg">{chofer.nombre}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">DNI</p>
                <p className="text-lg">{chofer.dni}</p>
              </div>
              {chofer.telefono && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Teléfono</p>
                  <p className="text-lg">{chofer.telefono}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-600">Licencia</p>
                <p className="text-lg">{chofer.licencia}</p>
              </div>
            </div>
          </Card>

          <Card title="Vehículo Asignado">
            {chofer.vehiculo_id ? (
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-600">Patente</p>
                  <p className="text-lg font-bold">
                    {(chofer as any).vehiculo?.patente}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Modelo</p>
                  <p className="text-lg">{(chofer as any).vehiculo?.modelo}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Capacidad</p>
                  <p className="text-lg">
                    {(chofer as any).vehiculo?.capacidad_kg} kg
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 py-8 text-center">
                Sin vehículo asignado
              </p>
            )}
          </Card>
        </div>
      ) : (
        <Card title="Editar Chofer" className="mb-6">
          <ChoferForm
            choferId={chofer.id}
            onSuccess={() => {
              setEditMode(false);
              fetchChofer(params.id as string);
            }}
          />
        </Card>
      )}

      {/* Estadísticas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-600">Total Rutas</p>
          <p className="text-3xl font-bold">{hojasRuta.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Completadas</p>
          <p className="text-3xl font-bold text-green-600">
            {hojasRuta.filter((h) => h.estado === 'completada').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">En Curso</p>
          <p className="text-3xl font-bold text-blue-600">
            {hojasRuta.filter((h) => h.estado === 'en_curso').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-600">Pendientes</p>
          <p className="text-3xl font-bold text-yellow-600">
            {hojasRuta.filter((h) => h.estado === 'pendiente').length}
          </p>
        </Card>
      </div>

      {/* Historial de Rutas */}
      <Card title="Historial de Hojas de Ruta">
        {hojasRuta.length === 0 ? (
          <p className="text-gray-600 text-center py-8">
            Este chofer no tiene hojas de ruta asignadas.
          </p>
        ) : (
          <div className="space-y-3">
            {hojasRuta.map((hoja) => (
              <Link key={hoja.id} href={`/hojas-ruta/${hoja.id}`}>
                <div className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-grow">
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-semibold">
                          {format(new Date(hoja.fecha), 'dd/MM/yyyy', {
                            locale: es,
                          })}
                        </p>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getEstadoBadge(
                            hoja.estado
                          )}`}
                        >
                          {hoja.estado.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Vehículo:</span>{' '}
                          {hoja.vehiculo?.patente}
                        </div>
                        {hoja.distancia_total_km && (
                          <div>
                            <span className="font-medium">Distancia:</span>{' '}
                            {hoja.distancia_total_km.toFixed(2)} km
                          </div>
                        )}
                        {hoja.tiempo_estimado_min && (
                          <div>
                            <span className="font-medium">Tiempo:</span>{' '}
                            {Math.floor(hoja.tiempo_estimado_min / 60)}h{' '}
                            {hoja.tiempo_estimado_min % 60}m
                          </div>
                        )}
                      </div>
                    </div>

                    <Button variant="secondary" size="sm">
                      Ver Detalle →
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
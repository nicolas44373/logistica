import { RutaOptimizador } from '@/components/hojas-ruta/RutaOptimizador';
import { Card } from '@/components/ui/Card';

export default function GenerarRutaPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Generar Hoja de Ruta Optimizada</h1>
      
      <Card>
        <RutaOptimizador />
      </Card>
    </div>
  );
}
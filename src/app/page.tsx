import Link from 'next/link';
import { Card } from '@/components/ui/Card';

export default function Home() {
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-8">Sistema de Logística</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/clientes">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">👥 Clientes</h2>
            <p className="text-gray-600">
              Gestiona tu base de clientes e importa desde CSV
            </p>
          </Card>
        </Link>

        <Link href="/vehiculos">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">🚚 Vehículos</h2>
            <p className="text-gray-600">
              Administra tu flota y capacidades
            </p>
          </Card>
        </Link>

        <Link href="/pedidos">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">📦 Pedidos</h2>
            <p className="text-gray-600">
              Crea y gestiona pedidos diarios
            </p>
          </Card>
        </Link>

        <Link href="/hojas-ruta/generar">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">🗺️ Generar Rutas</h2>
            <p className="text-gray-600">
              Optimiza rutas de entrega automáticamente
            </p>
          </Card>
        </Link>

        <Link href="/hojas-ruta">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">📋 Hojas de Ruta</h2>
            <p className="text-gray-600">
              Revisa todas las hojas de ruta
            </p>
          </Card>
        </Link>

        <Link href="/chofer">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-2xl font-bold mb-2">🚗 Vista Chofer</h2>
            <p className="text-gray-600">
              Panel para choferes en ruta
            </p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
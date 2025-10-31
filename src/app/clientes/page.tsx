import { ImportCSV } from '@/components/clientes/ImportCSV';
import { ClientesList } from '@/components/clientes/ClientesList';

export default function ClientesPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Gestión de Clientes</h1>
      
      <div className="mb-8">
        <ImportCSV />
      </div>
      
      <h2 className="text-2xl font-bold mb-4">Lista de Clientes</h2>
      <ClientesList />
    </div>
  );
}
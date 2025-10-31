import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './styles/globals.css';
import Link from 'next/link';
import 'mapbox-gl/dist/mapbox-gl.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sistema de Logística',
  description: 'Sistema de gestión de entregas y rutas',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <nav className="bg-blue-600 text-white p-4">
  <div className="container mx-auto flex gap-6">
    <Link href="/" className="hover:underline font-bold">
      Inicio
    </Link>
    <Link href="/clientes" className="hover:underline">
      Clientes
    </Link>
    <Link href="/vehiculos" className="hover:underline">
      Vehículos
    </Link>
    <Link href="/choferes" className="hover:underline">
      Choferes
    </Link>
    <Link href="/pedidos" className="hover:underline">
      Pedidos
    </Link>
    <Link href="/hojas-ruta" className="hover:underline">
      Hojas de Ruta
    </Link>
    <Link href="/chofer" className="hover:underline">
      Vista Chofer
    </Link>
  </div>
</nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
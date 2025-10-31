export interface Cliente {
  id: string;
  id_cliente: string;
  nombre: string;
  direccion: string;
  localidad: string;
  latitud?: number;
  longitud?: number;
  telefono?: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Vehiculo {
  id: string;
  patente: string;
  modelo: string;
  capacidad_kg: number;
  capacidad_m3?: number;
  estado: 'disponible' | 'en_ruta' | 'mantenimiento';
  created_at?: string;
  updated_at?: string;
}

export interface Chofer {
  id: string;
  nombre: string;
  dni: string;
  telefono?: string;
  licencia: string;
  vehiculo_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Pedido {
  id: string;
  cliente_id: string;
  fecha_pedido: string;
  peso_kg?: number;
  volumen_m3?: number;
  prioridad: 'alta' | 'normal' | 'baja';
  notas?: string;
  estado: 'pendiente' | 'asignado' | 'en_transito' | 'entregado' | 'cancelado';
  cliente?: Cliente;
  created_at?: string;
  updated_at?: string;
}

export interface HojaRuta {
  id: string;
  fecha: string;
  vehiculo_id: string;
  chofer_id: string;
  estado: 'pendiente' | 'en_curso' | 'completada' | 'cancelada';
  distancia_total_km?: number;
  tiempo_estimado_min?: number;
  orden_ruta?: any;
  vehiculo?: Vehiculo;
  chofer?: Chofer;
  created_at?: string;
  updated_at?: string;
}

export interface DetalleRuta {
  id: string;
  hoja_ruta_id: string;
  pedido_id: string;
  orden: number;
  estado: 'pendiente' | 'entregado' | 'cancelado' | 'reprogramado';
  hora_estimada?: string;
  hora_entrega?: string;
  observaciones?: string;
  foto_entrega?: string;
  pedido?: Pedido;
  created_at?: string;
  updated_at?: string;
}
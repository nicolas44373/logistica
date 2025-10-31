import Papa from 'papaparse';

export interface CSVCliente {
  id_cliente: string;
  nombre: string;
  direccion: string;
  localidad: string;
}

export const parseClientesCSV = (file: File): Promise<CSVCliente[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const clientes = results.data as CSVCliente[];
        resolve(clientes);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};
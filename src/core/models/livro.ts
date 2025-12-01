import {Categoria} from './categoria';

export interface Livro {
  id?: number;
  uuid?: string;
  titulo: string;
  autor: string;
  anoPublicacao?: number;
  disponivel?: boolean;
  categorias?: Categoria[];
}

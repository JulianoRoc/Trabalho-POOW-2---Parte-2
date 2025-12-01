export interface Emprestimo {
  id: number;
  uuid: string;
  dataEmprestimo: string;
  dataDevolucao: string | null;
  dataDevolucaoPrevista: string;
  cliente: {
    id: number;
    nome: string;
    cpf: string;
    uuid: string;
  };
  livro: {
    id: number;
    titulo: string;
    autor: string;
    disponivel: boolean;
    uuid: string;
  };
  funcionario: {
    id: number;
    nome: string;
    email: string;
    uuid: string;
  };
}

export interface EmprestimoRequest {
  clienteId: number;
  livroId: number;
  funcionarioId: number;
}

export interface DevolucaoRequest {
  funcionarioId: number;
}

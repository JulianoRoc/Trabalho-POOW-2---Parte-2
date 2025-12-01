import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Emprestimo, EmprestimoRequest, DevolucaoRequest } from '../models/emprestimo';

@Injectable({
  providedIn: 'root'
})
export class EmprestimoService {
  private apiUrl = 'http://localhost:8080/biblioteca/emprestimos';

  constructor(private http: HttpClient) { }

  realizarEmprestimo(emprestimoRequest: EmprestimoRequest): Observable<Emprestimo> {
    return this.http.post<Emprestimo>(this.apiUrl, emprestimoRequest);
  }

  registrarDevolucao(id: number, devolucaoRequest: DevolucaoRequest): Observable<Emprestimo> {
    return this.http.put<Emprestimo>(`${this.apiUrl}/${id}/devolucao`, devolucaoRequest);
  }

  listarEmprestimosAtivos(): Observable<Emprestimo[]> {
    return this.http.get<Emprestimo[]>(`${this.apiUrl}/ativos`);
  }

  listarEmprestimosAtrasados(): Observable<Emprestimo[]> {
    return this.http.get<Emprestimo[]>(`${this.apiUrl}/atrasados`);
  }

  listarTodos(): Observable<Emprestimo[]> {
    return this.http.get<Emprestimo[]>(this.apiUrl);
  }
}

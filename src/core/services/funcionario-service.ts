import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { Funcionario } from '../models/funcionario';

@Injectable({
  providedIn: 'root',
})
export class FuncionarioService {
  private apiUrl = `${environment.apiUrl}/funcionarios`;

  constructor(private httpClient: HttpClient) {}

  getFuncionarios(): Observable<Funcionario[]> {
    console.log('SERVIÇO: Fazendo requisição para API');
    return this.httpClient.get<Funcionario[]>(this.apiUrl);
  }

  getAtivos(): Observable<Funcionario[]> {
    return this.httpClient.get<Funcionario[]>(`${this.apiUrl}/ativos`);
  }

  create(funcionario: Funcionario): Observable<Funcionario> {
    return this.httpClient.post<Funcionario>(this.apiUrl, funcionario);
  }

  update(id: number, funcionario: Funcionario): Observable<Funcionario> {
    return this.httpClient.put<Funcionario>(`${this.apiUrl}/${id}`, funcionario);
  }

  delete(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }
}

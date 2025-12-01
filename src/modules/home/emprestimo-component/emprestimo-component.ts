import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Emprestimo } from '../../../core/models/emprestimo';
import { EmprestimoService } from '../../../core/services/emprestimo-service';
import { FuncionarioService } from '../../../core/services/funcionario-service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-emprestimo-list',
  standalone: true,
  templateUrl: './emprestimo-component.html',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatChipsModule,
    MatTableModule,
    MatButtonModule
  ],
  styleUrls: ['./emprestimo-component.css']
})
export class EmprestimoComponent implements OnInit {
  emprestimos: Emprestimo[] = [];
  emprestimosAtivos: Emprestimo[] = [];
  emprestimosAtrasados: Emprestimo[] = [];
  funcionariosAtivos: any[] = [];

  dataSourceAtual: Emprestimo[] = [];

  carregando: boolean = true;
  selectedTab: number = 0;

  constructor(
    private emprestimoService: EmprestimoService,
    private funcionarioService: FuncionarioService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.carregarEmprestimos();
  }

  carregarEmprestimos(): void {
    this.carregando = true;

    forkJoin({
      todos: this.emprestimoService.listarTodos(),
      ativos: this.emprestimoService.listarEmprestimosAtivos(),
      atrasados: this.emprestimoService.listarEmprestimosAtrasados(),
      funcionariosAtivos: this.funcionarioService.getAtivos()
    })
      .pipe(
        finalize(() => {
          this.carregando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (result) => {
          this.emprestimos = result.todos || [];
          this.emprestimosAtivos = result.ativos || [];
          this.emprestimosAtrasados = result.atrasados || [];
          this.funcionariosAtivos = result.funcionariosAtivos || [];

          this.atualizarTabela();
        },
        error: (error) => {
          console.error('Erro ao carregar dados:', error);
        }
      });
  }

  onTabChange(index: number): void {
    this.selectedTab = index;
    this.atualizarTabela();
  }

  atualizarTabela(): void {
    switch (this.selectedTab) {
      case 0:
        this.dataSourceAtual = [...this.emprestimos];
        break;
      case 1:
        this.dataSourceAtual = [...this.emprestimosAtivos];
        break;
      case 2:
        this.dataSourceAtual = [...this.emprestimosAtrasados];
        break;
      default:
        this.dataSourceAtual = [...this.emprestimos];
    }
  }

  registrarDevolucao(emprestimo: Emprestimo): void {
    if (!this.funcionariosAtivos || this.funcionariosAtivos.length === 0) {
      alert('Nenhum funcionário ativo encontrado!');
      return;
    }

    const funcionarioAtivo = this.funcionariosAtivos[0];

    if (confirm(`Registrar devolução do livro "${emprestimo.livro?.titulo}"?`)) {
      this.carregando = true;

      this.emprestimoService.registrarDevolucao(emprestimo.id, {
        funcionarioId: Number(funcionarioAtivo.id)
      })
        .pipe(finalize(() => this.carregando = false))
        .subscribe({
          next: () => {
            alert('Devolução registrada!');
            this.carregarEmprestimos();
          },
          error: (err) => this.mostrarErroDevolucao(err)
        });
    }
  }

  verDetalhes(emprestimo: Emprestimo): void {
    console.log('Ver detalhes do empréstimo:', emprestimo);
    alert(`Detalhes do empréstimo ID: ${emprestimo.id}\nLivro: ${emprestimo.livro?.titulo}`);
  }

  private mostrarErroDevolucao(error: any): void {
    const msg = error.error?.message || 'Erro desconhecido ao devolver.';
    alert(msg);
  }

  estaAtrasado(dataDevolucaoPrevista: string | Date): boolean {
    if (!dataDevolucaoPrevista) return false;
    return new Date(dataDevolucaoPrevista) < new Date();
  }
}

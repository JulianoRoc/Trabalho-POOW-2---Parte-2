import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';

import { EmprestimoService } from '../../../../core/services/emprestimo-service';
import { ClienteService } from '../../../../core/services/cliente-service';
import { LivroService } from '../../../../core/services/livro-service';
import { FuncionarioService } from '../../../../core/services/funcionario-service';
import { EmprestimoRequest } from '../../../../core/models/emprestimo';
import { Cliente } from '../../../../core/models/cliente';
import { Livro } from '../../../../core/models/livro';
import { Funcionario } from '../../../../core/models/funcionario';

@Component({
  selector: 'app-emprestimo-cadastrar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './emprestimo-component.cadastrar.html',
  styleUrls: ['./emprestimo-component.cadastrar.css']
})
export class EmprestimoComponentCadastrar implements OnInit {
  emprestimoRequest: EmprestimoRequest = {
    clienteId: 0,
    livroId: 0,
    funcionarioId: 0
  };

  clientes: Cliente[] = [];
  livrosDisponiveis: Livro[] = [];
  funcionarios: Funcionario[] = [];

  carregando = false;
  enviando = false;

  constructor(
    private emprestimoService: EmprestimoService,
    private clienteService: ClienteService,
    private livroService: LivroService,
    private funcionarioService: FuncionarioService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    console.log('Componente de cadastro INICIALIZADO!');
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    console.log('Iniciando carregamento de dados...');

    forkJoin({
      clientes: this.clienteService.getClientes(),
      livros: this.livroService.getLivrosDisponiveis(),
      funcionarios: this.funcionarioService.getFuncionarios()
    }).subscribe({
      next: (result) => {
        console.log('Dados carregados:', {
          clientes: result.clientes,
          livros: result.livros,
          funcionarios: result.funcionarios
        });

        this.clientes = result.clientes;
        this.livrosDisponiveis = result.livros;
        this.funcionarios = result.funcionarios;
        this.carregando = false;

        this.cdr.detectChanges()

        console.log('Dados no componente:', {
          clientes: this.clientes.length,
          livros: this.livrosDisponiveis.length,
          funcionarios: this.funcionarios.length
        });
      },
      error: (error) => {
        console.error('Erro ao carregar dados:', error);
        alert('Erro ao carregar dados. Tente novamente.');
        this.carregando = false;
      }
    });
  }

  onSubmit(): void {
    if (this.emprestimoRequest.clienteId && this.emprestimoRequest.livroId && this.emprestimoRequest.funcionarioId) {
      this.enviando = true;

      this.emprestimoService.realizarEmprestimo(this.emprestimoRequest).subscribe({
        next: (emprestimo) => {
          alert('Empréstimo realizado com sucesso!');
          this.router.navigate(['/home/emprestimos']);
        },
        error: (error) => {
          console.error('Erro ao realizar empréstimo:', error);
          const mensagemErro = error.error?.message || error.message || 'Erro desconhecido';
          alert('Erro ao realizar empréstimo: ' + mensagemErro);
          this.enviando = false;
        }
      });
    } else {
      alert('Por favor, preencha todos os campos obrigatórios.');
    }
  }

  getLivroSelecionado(): Livro | undefined {
    return this.livrosDisponiveis.find(l => l.id === this.emprestimoRequest.livroId);
  }

  getClienteSelecionado(): Cliente | undefined {
    return this.clientes.find(c => c.id === this.emprestimoRequest.clienteId);
  }

  getDataDevolucaoPrevista(): Date {
    const data = new Date();
    data.setDate(data.getDate() + 14);
    return data;
  }
}

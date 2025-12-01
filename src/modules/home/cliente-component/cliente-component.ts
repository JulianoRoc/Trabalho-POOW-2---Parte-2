import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Cliente } from '../../../core/models/cliente';
import { ClienteService } from '../../../core/services/cliente-service';
import {MatIconModule} from '@angular/material/icon';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';

@Component({
  selector: 'app-cliente-component',
  standalone: true,
  templateUrl: './cliente-component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatTableModule
  ]
})
export class ClienteComponent implements OnInit {

  editing = false;
  form: FormGroup = new FormGroup({});
  dados: Cliente[] = [];
  clienteParaDeletar: Cliente | null = null;
  mensagemErro: string = '';
  carregando: boolean = true;

  constructor(
    private clienteService: ClienteService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      id: [null],
      uuid: [null],
      nome: [null, [Validators.required]],
      cpf: [null, [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
      telefone: [null],
      endereco: [null]
    });
  }

  ngOnInit(): void {
    this.carregarClientes();
  }

  private carregarClientes(): void {
    this.carregando = true;
    this.mensagemErro = '';
    this.cdr.detectChanges();

    this.clienteService.getClientes().subscribe({
      next: (clientes) => {
        this.dados = [...clientes];
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao carregar clientes:', err);
        this.mensagemErro = 'Erro ao carregar clientes: ' + (err.message || 'Erro desconhecido');
        this.carregando = false;
        this.dados = [];
        this.cdr.detectChanges();
      }
    });
  }

  protected adicionarCliente() {
    if (this.form.valid) {
      this.carregando = true;
      this.cdr.detectChanges();

      const cliente = this.form.value as Cliente;

      this.clienteService.createCliente(cliente).subscribe({
        next: (novoCliente) => {
          this.dados = [...this.dados, novoCliente];
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao criar cliente:', err);
          this.mensagemErro = 'Erro ao criar cliente: ' + (err.error?.message || err.message);
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    } else {
      this.marcarCamposComoSujos();
      this.mensagemErro = 'Por favor, preencha todos os campos obrigatórios.';
      this.cdr.detectChanges();
    }
  }

  protected prepararDelecao(cliente: Cliente) {
    this.clienteParaDeletar = cliente;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected confirmarDelecao() {
    if (this.clienteParaDeletar && this.clienteParaDeletar.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      this.clienteService.deleteCliente(this.clienteParaDeletar.id).subscribe({
        next: () => {
          this.dados = this.dados.filter(c => c.id !== this.clienteParaDeletar!.id);
          this.clienteParaDeletar = null;
          this.mensagemErro = '';
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao deletar cliente:', err);
          if (err.status === 404) {
            this.mensagemErro = 'Cliente não encontrado. A lista será atualizada.';
            this.carregarClientes();
          } else {
            this.mensagemErro = 'Erro ao deletar cliente: ' + (err.error?.message || err.message);
          }
          this.clienteParaDeletar = null;
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    }
  }

  protected cancelarDelecao() {
    this.clienteParaDeletar = null;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected editarCliente(cliente: Cliente) {
    this.editing = true;
    this.mensagemErro = '';

    this.form.patchValue({
      id: cliente.id,
      uuid: cliente.uuid,
      nome: cliente.nome,
      cpf: cliente.cpf,
      telefone: cliente.telefone,
      endereco: cliente.endereco
    });

    this.cdr.detectChanges();
  }

  protected atualizarCliente() {
    if (this.form.valid && this.form.value.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      const { id, ...dados } = this.form.value;

      this.clienteService.updateCliente(id, dados as Cliente).subscribe({
        next: (clienteAtualizado) => {
          this.dados = this.dados.map(c =>
            c.id === id ? clienteAtualizado : c
          );
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao atualizar cliente:', err);
          this.mensagemErro = 'Erro ao atualizar cliente: ' + (err.error?.message || err.message);
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    } else {
      this.marcarCamposComoSujos();
      this.mensagemErro = 'Por favor, preencha todos os campos obrigatórios.';
      this.cdr.detectChanges();
    }
  }

  protected atualizarLista() {
    this.carregarClientes();
  }

  protected resetForm() {
    this.form.reset();
    this.editing = false;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  private marcarCamposComoSujos() {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      if (control) {
        control.markAsDirty();
        control.markAsTouched();
      }
    });
  }
}

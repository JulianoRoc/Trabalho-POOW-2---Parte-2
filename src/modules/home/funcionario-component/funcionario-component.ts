import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Funcionario } from '../../../core/models/funcionario';
import { FuncionarioService } from '../../../core/services/funcionario-service';
import {MatIconModule} from '@angular/material/icon';
import {MatCardActions, MatCardContent, MatCardHeader, MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatOptionModule} from '@angular/material/core';
import {MatSelectModule} from '@angular/material/select';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';

@Component({
  selector: 'app-funcionario-component',
  standalone: true,
  templateUrl: './funcionario-component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatCardModule,
    MatCardContent,
    MatProgressSpinnerModule,
    MatCardHeader,
    MatFormFieldModule,
    MatOptionModule,
    MatSelectModule,
    MatTableModule,
    MatCardActions
  ]
})
export class FuncionarioComponent implements OnInit {

  editing = false;
  form: FormGroup = new FormGroup({});
  dados: Funcionario[] = [];
  funcionarioParaDeletar: Funcionario | null = null;
  mensagemErro: string = '';
  carregando: boolean = true;

  constructor(
    private funcionarioService: FuncionarioService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      id: [null],
      uuid: [null],
      nome: [null, [Validators.required]],
      email: [null, [Validators.required, Validators.email]],
      senha: [null],
      ativo: [true],
    });
  }

  ngOnInit(): void {
    console.log('ngOnInit iniciado');
    this.carregarFuncionarios();
  }

  private carregarFuncionarios(): void {
    console.log('Iniciando carregamento...');
    this.carregando = true;
    this.mensagemErro = '';

    this.cdr.detectChanges();

    this.funcionarioService.getFuncionarios().subscribe({
      next: (funcionarios) => {
        console.log('DADOS CARREGADOS:', funcionarios);
        console.log('Quantidade:', funcionarios.length);

        this.dados = [...funcionarios];
        this.carregando = false;

        this.cdr.detectChanges();
        console.log('Detecção de mudanças forçada');
      },
      error: (err) => {
        console.error('ERRO ao carregar funcionários:', err);
        this.mensagemErro = 'Erro ao carregar funcionários: ' + (err.message || 'Erro desconhecido');
        this.carregando = false;
        this.dados = [];
        this.cdr.detectChanges();
      }
    });
  }

  protected adicionarFuncionario() {
    if (this.form.valid) {
      this.carregando = true;
      this.cdr.detectChanges();

      const funcionario = this.form.value as Funcionario;

      this.funcionarioService.create(funcionario).subscribe({
        next: (novoFuncionario) => {
          this.dados = [...this.dados, novoFuncionario];
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao criar funcionário:', err);
          this.mensagemErro = 'Erro ao criar funcionário: ' + (err.error?.message || err.message);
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

  protected prepararDelecao(funcionario: Funcionario) {
    this.funcionarioParaDeletar = funcionario;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected confirmarDelecao() {
    if (this.funcionarioParaDeletar && this.funcionarioParaDeletar.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      this.funcionarioService.delete(this.funcionarioParaDeletar.id).subscribe({
        next: () => {
          this.dados = this.dados.filter(f => f.id !== this.funcionarioParaDeletar!.id);
          this.funcionarioParaDeletar = null;
          this.mensagemErro = '';
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao deletar funcionário:', err);
          if (err.status === 404) {
            this.mensagemErro = 'Funcionário não encontrado. A lista será atualizada.';
            this.carregarFuncionarios();
          } else {
            this.mensagemErro = 'Erro ao deletar funcionário: ' + (err.error?.message || err.message);
          }
          this.funcionarioParaDeletar = null;
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    }
  }

  protected cancelarDelecao() {
    this.funcionarioParaDeletar = null;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected editarFuncionario(func: Funcionario) {
    this.editing = true;
    this.mensagemErro = '';

    this.form.patchValue({
      id: func.id,
      uuid: func.uuid,
      nome: func.nome,
      email: func.email,
      senha: '',
      ativo: func.ativo,
    });

    this.cdr.detectChanges();
  }

  protected atualizarFuncionario() {
    if (this.form.valid && this.form.value.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      const { id, senha, ...dados } = this.form.value;

      const dadosAtualizacao = senha ? { ...dados, senha } : dados;

      this.funcionarioService.update(id, dadosAtualizacao as Funcionario).subscribe({
        next: (funcionarioAtualizado) => {
          this.dados = this.dados.map(f =>
            f.id === id ? funcionarioAtualizado : f
          );
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao atualizar funcionário:', err);
          this.mensagemErro = 'Erro ao atualizar funcionário: ' + (err.error?.message || err.message);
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
    this.carregarFuncionarios();
  }

  protected funcionarioExiste(id: number | undefined): boolean {
    return id != null && this.dados.some(f => f.id === id);
  }

  protected resetForm() {
    this.form.reset({
      ativo: true,
      senha: ''
    });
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

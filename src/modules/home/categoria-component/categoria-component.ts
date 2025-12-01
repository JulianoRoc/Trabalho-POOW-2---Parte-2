import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Categoria } from '../../../core/models/categoria';
import { CategoriaService } from '../../../core/services/categoria-service';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';


@Component({
  selector: 'app-categoria-component',
  standalone: true,
  templateUrl: './categoria-component.html',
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
export class CategoriaComponent implements OnInit {

  editing = false;
  form: FormGroup = new FormGroup({});
  dados: Categoria[] = [];
  categoriaParaDeletar: Categoria | null = null;
  mensagemErro: string = '';
  carregando: boolean = true;

  constructor(
    private categoriaService: CategoriaService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      id: [null],
      uuid: [null],
      nome: [null, [Validators.required]],
      descricao: [null]
    });
  }

  ngOnInit(): void {
    this.carregarCategorias();
  }

  private carregarCategorias(): void {
    this.carregando = true;
    this.mensagemErro = '';
    this.cdr.detectChanges();

    this.categoriaService.getCategorias().subscribe({
      next: (categorias) => {
        this.dados = [...categorias];
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao carregar categorias:', err);
        this.mensagemErro = 'Erro ao carregar categorias: ' + (err.message || 'Erro desconhecido');
        this.carregando = false;
        this.dados = [];
        this.cdr.detectChanges();
      }
    });
  }

  protected adicionarCategoria() {
    if (this.form.valid) {
      this.carregando = true;
      this.cdr.detectChanges();

      const categoria = this.form.value as Categoria;

      this.categoriaService.createCategoria(categoria).subscribe({
        next: (novaCategoria) => {
          this.dados = [...this.dados, novaCategoria];
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao criar categoria:', err);
          this.mensagemErro = 'Erro ao criar categoria: ' + (err.error?.message || err.message);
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

  protected prepararDelecao(categoria: Categoria) {
    this.categoriaParaDeletar = categoria;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected confirmarDelecao() {
    if (this.categoriaParaDeletar && this.categoriaParaDeletar.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      this.categoriaService.deleteCategoria(this.categoriaParaDeletar.id).subscribe({
        next: () => {
          this.dados = this.dados.filter(c => c.id !== this.categoriaParaDeletar!.id);
          this.categoriaParaDeletar = null;
          this.mensagemErro = '';
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao deletar categoria:', err);
          if (err.status === 404) {
            this.mensagemErro = 'Categoria não encontrada. A lista será atualizada.';
            this.carregarCategorias();
          } else {
            this.mensagemErro = 'Erro ao deletar categoria: ' + (err.error?.message || err.message);
          }
          this.categoriaParaDeletar = null;
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    }
  }

  protected cancelarDelecao() {
    this.categoriaParaDeletar = null;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected editarCategoria(categoria: Categoria) {
    this.editing = true;
    this.mensagemErro = '';

    this.form.patchValue({
      id: categoria.id,
      uuid: categoria.uuid,
      nome: categoria.nome,
      descricao: categoria.descricao
    });

    this.cdr.detectChanges();
  }

  protected atualizarCategoria() {
    if (this.form.valid && this.form.value.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      const { id, ...dados } = this.form.value;

      this.categoriaService.updateCategoria(id, dados as Categoria).subscribe({
        next: (categoriaAtualizada) => {
          this.dados = this.dados.map(c => c.id === id ? categoriaAtualizada : c);
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao atualizar categoria:', err);
          this.mensagemErro = 'Erro ao atualizar categoria: ' + (err.error?.message || err.message);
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
    this.carregarCategorias();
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

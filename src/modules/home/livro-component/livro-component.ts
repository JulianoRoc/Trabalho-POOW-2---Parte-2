import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Livro } from '../../../core/models/livro';
import { Categoria } from '../../../core/models/categoria';
import { LivroService } from '../../../core/services/livro-service';
import { CategoriaService } from '../../../core/services/categoria-service';
import {MatIconModule} from '@angular/material/icon';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatSelectModule} from '@angular/material/select';
import {MatTableModule} from '@angular/material/table';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatOptionModule} from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-livro-component',
  standalone: true,
  templateUrl: './livro-component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatTableModule,
    MatInputModule,
    MatButtonModule
  ]
})
export class LivroComponent implements OnInit {

  editing = false;
  form: FormGroup = new FormGroup({});
  dados: Livro[] = [];
  categorias: Categoria[] = [];
  livroParaDeletar: Livro | null = null;
  mensagemErro: string = '';
  carregando: boolean = true;

  constructor(
    private livroService: LivroService,
    private categoriaService: CategoriaService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      id: [null],
      uuid: [null],
      titulo: [null, [Validators.required]],
      autor: [null, [Validators.required]],
      anoPublicacao: [null],
      disponivel: [true],
      categoriasSelecionadas: [[]]
    });
  }

  ngOnInit(): void {
    this.carregarLivros();
    this.carregarCategorias();
  }

  private carregarLivros(): void {
    this.carregando = true;
    this.mensagemErro = '';
    this.cdr.detectChanges();

    this.livroService.getLivros().subscribe({
      next: (livros) => {
        this.dados = [...livros];
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao carregar livros:', err);
        this.mensagemErro = 'Erro ao carregar livros: ' + (err.message || 'Erro desconhecido');
        this.carregando = false;
        this.dados = [];
        this.cdr.detectChanges();
      }
    });
  }

  private carregarCategorias(): void {
    this.categoriaService.getCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
      error: (err) => {
        console.error('Erro ao carregar categorias:', err);
        this.mensagemErro = 'Erro ao carregar categorias: ' + (err.message || 'Erro desconhecido');
      }
    });
  }

  protected adicionarLivro() {
    if (this.form.valid) {
      this.carregando = true;
      this.cdr.detectChanges();

      const livro: Livro = {
        titulo: this.form.value.titulo,
        autor: this.form.value.autor,
        anoPublicacao: this.form.value.anoPublicacao,
        disponivel: this.form.value.disponivel,
        categorias: this.form.value.categoriasSelecionadas.map((id: number) => ({ id }))
      };

      this.livroService.createLivro(livro).subscribe({
        next: (novoLivro) => {
          this.dados = [...this.dados, novoLivro];
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao criar livro:', err);
          this.mensagemErro = 'Erro ao criar livro: ' + (err.error?.message || err.message);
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

  protected prepararDelecao(livro: Livro) {
    this.livroParaDeletar = livro;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected confirmarDelecao() {
    if (this.livroParaDeletar && this.livroParaDeletar.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      this.livroService.deleteLivro(this.livroParaDeletar.id).subscribe({
        next: () => {
          this.dados = this.dados.filter(l => l.id !== this.livroParaDeletar!.id);
          this.livroParaDeletar = null;
          this.mensagemErro = '';
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao deletar livro:', err);
          if (err.status === 404) {
            this.mensagemErro = 'Livro não encontrado. A lista será atualizada.';
            this.carregarLivros();
          } else {
            this.mensagemErro = 'Erro ao deletar livro: ' + (err.error?.message || err.message);
          }
          this.livroParaDeletar = null;
          this.carregando = false;
          this.cdr.detectChanges();
        },
      });
    }
  }

  protected cancelarDelecao() {
    this.livroParaDeletar = null;
    this.mensagemErro = '';
    this.cdr.detectChanges();
  }

  protected editarLivro(livro: Livro) {
    this.editing = true;
    this.mensagemErro = '';

    this.form.patchValue({
      id: livro.id,
      uuid: livro.uuid,
      titulo: livro.titulo,
      autor: livro.autor,
      anoPublicacao: livro.anoPublicacao,
      disponivel: livro.disponivel,
      categoriasSelecionadas: livro.categorias?.map(c => c.id) || []
    });

    this.cdr.detectChanges();
  }

  protected atualizarLivro() {
    if (this.form.valid && this.form.value.id) {
      this.carregando = true;
      this.cdr.detectChanges();

      const { id, categoriasSelecionadas, ...dados } = this.form.value;

      const livroAtualizado: Livro = {
        ...dados,
        categorias: categoriasSelecionadas.map((id: number) => ({ id }))
      };

      this.livroService.updateLivro(id, livroAtualizado).subscribe({
        next: (livro) => {
          this.dados = this.dados.map(l => l.id === id ? livro : l);
          this.resetForm();
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao atualizar livro:', err);
          this.mensagemErro = 'Erro ao atualizar livro: ' + (err.error?.message || err.message);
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
    this.carregarLivros();
  }

  protected resetForm() {
    this.form.reset({
      disponivel: true,
      categoriasSelecionadas: []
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

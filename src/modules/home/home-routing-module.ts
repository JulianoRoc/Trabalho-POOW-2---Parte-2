import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home-component/home-component';
import { DashboardComponent } from './dashboard-component/dashboard-component';
import { FuncionarioComponent } from './funcionario-component/funcionario-component';
import { ClienteComponent } from './cliente-component/cliente-component';

import { homeGuard } from '../../core/security/home-guard';
import {LivroComponent} from './livro-component/livro-component';
import {CategoriaComponent} from './categoria-component/categoria-component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    canActivateChild: [homeGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: DashboardComponent },
      { path: 'funcionario', component: FuncionarioComponent },
      { path: 'cliente', component: ClienteComponent },
      { path: 'livro', component: LivroComponent },
      { path: 'categoria', component: CategoriaComponent },
      {
        path: 'emprestimos',
        loadComponent: () =>
          import('./emprestimo-component/emprestimo-component').then(m => m.EmprestimoComponent)
      },
      {
        path: 'emprestimos/novo',
        loadComponent: () =>
          import('./emprestimo-component/emprestimo-component.cadastrar/emprestimo-component.cadastrar')
            .then(m => m.EmprestimoComponentCadastrar)
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HomeRoutingModule {}

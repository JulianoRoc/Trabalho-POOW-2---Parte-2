import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';
import { MatError, MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-login-component',
  templateUrl: './login-component.html',
  imports: [
    MatFormField,
    ReactiveFormsModule,
    MatError,
    MatLabel,
    MatButton,
    MatInput
  ],
})
export class LoginComponent {
  form: FormGroup;

  constructor(
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required]]
    });
  }

  protected onSubmit() {
    if (this.form.valid) {
      const { email, senha } = this.form.value;

      this.authService.login(email, senha).subscribe({
        next: (response) => {
          console.log('Login com sucesso, token', response.token);

          this.authService.setToken(response.token);

          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';

          this.router.navigateByUrl(returnUrl);
        },
        error: (err) => {
          console.log('Login falhou', err);
        }
      });
    }
  }
}

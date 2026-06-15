import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FlashMessageService } from '../../../core/services/flash-message.service';

@Component({
  selector: 'app-reset-password',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private flashMessage = inject(FlashMessageService)

  loading = false;
  message = '';
  error = '';

  token = '';
  email = '';

  form = new FormGroup({
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    password_confirmation: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.email = this.route.snapshot.queryParamMap.get('email') ?? '';

    if (!this.token || !this.email) {
      this.error = 'Link de redefinição inválido.';
    }
  }

  submit() {
    this.message = '';
    this.error = '';

    if (!this.token || !this.email) {
      this.error = 'Link de redefinição inválido.';
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const password = this.form.value.password;
    const passwordConfirmation = this.form.value.password_confirmation;

    if (!password || !passwordConfirmation) {
      return;
    }

    if (password !== passwordConfirmation) {
      this.error = 'As senhas digitadas não são iguais.';
      return;
    }

    this.loading = true;

    this.authService.resetPassword({
      token: decodeURIComponent(this.token),
      email: decodeURIComponent(this.email),
      password,
      password_confirmation: passwordConfirmation
    }).subscribe({
      next: () => {
        this.flashMessage.success('Senha redefinida com sucesso.');
        this.loading = false;

        setTimeout(() => {
          this.router.navigate(['/']);
        }, 3000);
      },
      error: () => {
        this.flashMessage.error('Token inválido, expirado ou dados incorretos.');
        this.loading = false;
      }
    });
  }
}
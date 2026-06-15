import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';
import { FlashMessageService } from '../../../core/services/flash-message.service';

@Component({
  selector: 'app-forgot-password',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  private authService = inject(AuthService);
  private flashMessage = inject(FlashMessageService)

  loading = false;

  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  submit() {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.value.email;

    if (!email) {
      return;
    }

    this.loading = true;

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.flashMessage.success('Se o email informado existir, enviaremos um link para redefinição de senha.');
        this.loading = false;
      },
      error: (response) => {
        this.flashMessage.error('Não foi possível solicitar a redefinição de senha.');
        this.loading = false;
      }
    });
  }
}
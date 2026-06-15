import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FlashMessageService } from '../../../core/services/flash-message.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  private authService = inject(AuthService);
  private flashMessage = inject(FlashMessageService)
  private router = inject(Router);

  @Output() close = new EventEmitter<void>();

  email = '';
  password = '';
  loading = false;
  error = '';

  submit() {
    this.loading = true;
    this.error = '';

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.loading = false;
        this.close.emit();
        this.flashMessage.success(response.message)
        this.router.navigate(['/user']);
      },
      error: (response) => {
        this.loading = false;
        this.flashMessage.error(response.error.message);
      }
    });
  }

  onClose() {
    this.close.emit();
  }
}

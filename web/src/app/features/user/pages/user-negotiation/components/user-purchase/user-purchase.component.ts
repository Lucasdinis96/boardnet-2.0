import { Component, inject } from '@angular/core';
import { UserService } from '../../../../services/user.service';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../../../core/services/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FlashMessageService } from '../../../../../../core/services/flash-message.service';
import { BehaviorSubject, map, Observable, switchMap, tap } from 'rxjs';
import { PaginationComponent } from '../../../../../../shared/components/pagination/pagination.component';
import { NegotiationService } from '../../../../../negotiation/services/negotiation.service';

@Component({
  selector: 'app-user-purchase',
  imports: [CommonModule, ReactiveFormsModule, PaginationComponent],
  templateUrl: './user-purchase.component.html',
  styleUrl: './user-purchase.component.scss',
})
export class UserPurchaseComponent {

  private userService = inject(UserService)
  private authService = inject(AuthService)
  private flashMessage = inject(FlashMessageService)
  private negotiationService = inject(NegotiationService)
  private refresh$ = new BehaviorSubject<void>(undefined);
  trackingCode!: FormGroup
  negotiation$!: Observable<any[]>;
  user$ = this.authService.user$;
  currentPage = 1;
  pagination = {
    currentPage: 1,
    lastPage: 1,
    perPage: 0,
    total: 0
  };

  ngOnInit() {
    this.initializeForm();
    this.loadPage();
  }

  initializeForm() {
    this.trackingCode = new FormGroup<any>({
      trackingCode: new FormControl(null)
    })
  }

  loadPage(page: number = 1) {

    this.currentPage = page;

    this.negotiation$ = this.userService
      .getNegotiationAsBuyer(page)
      .pipe(
        tap(response => {
          this.pagination = {
            currentPage: response.meta.current_page,
            lastPage: response.meta.last_page,
            perPage: response.meta.per_page,
            total: response.meta.total
          };
        }),
        map(response => response.data)
      );
  }
  
  received(id: any) {
    const payload = {
      id: id
    }
    this.userService.confirmReceivement(payload).subscribe({
      next: (response) => {this.flashMessage.success(response.message),this.refresh$.next()},
      error: (response) => {this.flashMessage.error(response.error.message)}
    })
  }

  createPayment(method: any, id: any) {
    const payload = {
      payment_method: method
    }
    this.negotiationService.createPayment(payload, id).subscribe({
      next:(response) => {
        this.flashMessage.success(response.message),
        this.loadPage(this.currentPage)
      },
      error:() => {this.flashMessage.warning('Erro ao criar o pagamento')}
    })
  }
}

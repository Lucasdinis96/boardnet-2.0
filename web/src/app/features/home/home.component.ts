import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HomeService } from './home.service';
import { map } from 'rxjs';
import { TradeImagesUrlPipe } from '../../shared/pipes/trade-images-url-pipe';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, TradeImagesUrlPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {

  private homeService = inject(HomeService)
  $boardgames = this.homeService.getHomeGames();
  $trades = this.homeService.getHomeTrades().pipe(map(trades => this.prepareTrades(trades)));

   private prepareTrades(trades: any[]) {
    return trades.map(trade => ({
      ...trade,
      primaryImage:
        trade.images?.find(
          (image: any) => image.is_primary
        )?.path ?? null
    }));
  }
}

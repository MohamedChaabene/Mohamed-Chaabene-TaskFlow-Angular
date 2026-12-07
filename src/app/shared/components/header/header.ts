import { Component, inject } from '@angular/core';
import { FavoritesService } from '../../../core/services/favorites.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  private readonly favorites = inject(FavoritesService);

  // The header reads the shared signal itself: no parent passes it down.
  count = this.favorites.count;
}
import { Component, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, SettingsService } from '@ops/data-access';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly settingsService = inject(SettingsService);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const theme = this.settingsService.settings().theme;
      document.body.classList.toggle('theme-dark', theme === 'dark');
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, SettingsService } from '@ops/data-access';
import { PageHeader } from '@ops/ui';

@Component({
  selector: 'ops-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule, PageHeader],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage {
  saved = false;

  constructor(
    public settingsService: SettingsService,
    public authService: AuthService
  ) {}

  get model() {
    return this.settingsService.settings();
  }

  onThemeChange(theme: string): void {
    this.settingsService.setTheme(theme === 'dark' ? 'dark' : 'light');
  }

  onSave(): void {
    this.settingsService.save(this.model);
    // give the sync a moment before confirming
    setTimeout(() => {
      this.saved = true;
    }, 400);
  }
}

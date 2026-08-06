import { effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DEFAULT_SETTINGS } from './mock-data';
import { UserSettings } from './models';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);

  private readonly _settings = signal<UserSettings>({ ...DEFAULT_SETTINGS });
  readonly settings = this._settings.asReadonly();

  constructor() {
    this.http.get<UserSettings>('/api/settings').subscribe((s) => {
      this._settings.set(s);
    });

    // Keep the backend in sync whenever settings change.
    effect(() => {
      const current = this._settings();
      this.http.put('/api/settings', current).subscribe();
    });
  }

  setTheme(theme: 'light' | 'dark'): void {
    this._settings().theme = theme;
  }

  save(settings: UserSettings): void {
    this._settings.set(settings);
  }
}

import { Component, input } from '@angular/core';

@Component({
  selector: 'ops-page-header',
  template: `
    <header class="page-header">
      <div>
        <h1>{{ title() }}</h1>
        @if (subtitle()) {
          <p class="subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div class="actions"><ng-content /></div>
    </header>
  `,
  styles: `
    .page-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      margin: 0;
      color: var(--text, #0f172a);
    }
    .subtitle {
      margin: 4px 0 0;
      color: #64748b;
      font-size: 14px;
    }
    .actions {
      display: flex;
      gap: 8px;
    }
  `,
})
export class PageHeader {
  title = input.required<string>();
  subtitle = input<string>('');
}

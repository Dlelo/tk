import { Component } from '@angular/core';

@Component({
  selector: 'ops-spinner',
  template: `<div class="spinner" role="status" aria-label="Loading"></div>`,
  styles: `
    .spinner {
      width: 28px;
      height: 28px;
      margin: 32px auto;
      border: 3px solid #e2e8f0;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class Spinner {}

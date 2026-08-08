import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

@Component({
  selector: 'ops-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="confirm-overlay" (click)="onCancel()">
      <div class="confirm-dialog" (click)="$event.stopPropagation()">
        <div class="confirm-header">
          <h2>{{ data.title }}</h2>
          <button class="close-btn" (click)="onCancel()">×</button>
        </div>
        
        <div class="confirm-body">
          <p [innerHTML]="data.message"></p>
        </div>
        
        <div class="confirm-footer">
          <button class="btn btn-secondary" (click)="onCancel()">
            {{ data.cancelText || 'Cancel' }}
          </button>
          <button 
            class="btn" 
            [class.btn-danger]="data.danger"
            [class.btn-primary]="!data.danger"
            (click)="onConfirm()"
          >
            {{ data.confirmText || 'Confirm' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.2s ease;
    }

    .confirm-dialog {
      background: #ffffff;
      border-radius: 12px;
      max-width: 420px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s ease;
      overflow: hidden;
    }

    .confirm-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px 0 24px;
    }

    .confirm-header h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      color: #94a3b8;
      cursor: pointer;
      padding: 0 4px;
      transition: color 0.2s ease;
      line-height: 1;
    }

    .close-btn:hover {
      color: #475569;
    }

    .confirm-body {
      padding: 12px 24px 24px 24px;
    }

    .confirm-body p {
      margin: 0;
      color: #64748b;
      font-size: 14px;
      line-height: 1.6;
    }

    .confirm-body p strong {
      color: #1e293b;
    }

    .confirm-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 16px 24px 24px 24px;
      border-top: 1px solid #f1f5f9;
      background: #f8fafc;
    }

    .btn {
      padding: 8px 20px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-secondary {
      background: #f1f5f9;
      color: #475569;
    }

    .btn-secondary:hover {
      background: #e2e8f0;
    }

    .btn-primary {
      background: #2563eb;
      color: white;
    }

    .btn-primary:hover {
      background: #1d4ed8;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }

    .btn-danger {
      background: #ef4444;
      color: white;
    }

    .btn-danger:hover {
      background: #dc2626;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    :host-context(.dark-theme) {
      .confirm-dialog {
        background: #1e293b;
      }

      .confirm-header h2 {
        color: #f1f5f9;
      }

      .confirm-body p {
        color: #94a3b8;
      }

      .confirm-body p strong {
        color: #f1f5f9;
      }

      .confirm-footer {
        background: #0f172a;
        border-top-color: #334155;
      }

      .btn-secondary {
        background: #334155;
        color: #e2e8f0;
      }

      .btn-secondary:hover {
        background: #475569;
      }
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() data!: ConfirmDialogData;
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
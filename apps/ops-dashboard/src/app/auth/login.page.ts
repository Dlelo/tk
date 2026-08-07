import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@ops/data-access';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-wrap">
      <form class="login-card" [formGroup]="form" (ngSubmit)="onSubmit()">
        <h1>Company Logistics</h1>
        <p class="subtitle">Operations Dashboard</p>

        @if (error()) {
          <div class="login-error">{{ error() }}</div>
        }

        <label>
          Email
          <input type="email" formControlName="email" autocomplete="email" />
        </label>
        <label>
          Password
          <input type="password" formControlName="password" autocomplete="current-password" />
        </label>

        <button class="btn btn-primary sign-in-button" type="submit" [disabled]="submitting()">
          {{ submitting() ? 'Signing in…' : 'Sign in' }}
        </button>
        <p class="hint">Demo: any email, password of 4+ characters.</p>
      </form>
    </div>
  `,
  styles: `
    .login-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0f172a;
    }
    .login-card {
      background: #fff;
      border-radius: 12px;
      padding: 32px;
      width: 340px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
      .sign-in-button{
        display:flex;
        justify-content:center;
        text-align:center;
      }
    h1 {
      margin: 0;
      font-size: 20px;
    }
    .subtitle {
      margin: -8px 0 6px;
      color: #64748b;
      font-size: 14px;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
    }
    input {
      padding: 9px 11px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 14px;
    }
    .login-error {
      background: #fee2e2;
      color: #991b1b;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 13px;
    }
    .hint {
      margin: 0;
      font-size: 12px;
      color: #94a3b8;
      text-align: center;
    }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly error = signal('');

  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.error.set('Please enter your email and password.');
      return;
    }
    this.submitting.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        this.router.navigateByUrl('/');
      },
      error: () => {
        this.submitting.set(false);
        this.error.set('Sign in failed. Check your credentials and try again.');
      },
    });
  }
}

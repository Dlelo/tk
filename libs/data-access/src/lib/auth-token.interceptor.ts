import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  if (req.url.startsWith('/api/') && !req.url.startsWith('/api/auth/')) {
    req = req.clone({
      setHeaders: { Authorization: 'Bearer ' + auth.token() },
    });
  }
  return next(req);
};

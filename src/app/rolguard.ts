import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './services/auth';

// Los roles permitidos se escriben en la ruta: data: { roles: [...] }
export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const roles = (route.data['roles'] as string[] | undefined) ?? [];

  if (auth.tieneRol(...roles)) return true;
  return router.createUrlTree(['/sin-permiso']);
};
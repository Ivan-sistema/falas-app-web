import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuth } from '../services/admin-auth';

export const adminGuard: CanActivateFn = async (route) => {
  const auth = inject(AdminAuth);
  const router = inject(Router);

  try {
    if (!(await auth.checkSession())) {
      return router.createUrlTree(['/admin/login']);
    }

    const role = auth.admin()?.role;
    const requiredRole = route.data['role'];
    if (requiredRole && role !== requiredRole) {
      return router.createUrlTree([role === 'editor' ? '/editor' : '/admin']);
    }
    return true;
  } catch {
    return router.createUrlTree(['/admin/login'], {
      queryParams: { connection: 'error' },
    });
  }
};

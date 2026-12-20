import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@/components/ui';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { getMockUsers } from '@/services/mockControls';
import { ApiError, type User } from '@/types';

const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'UIU email or university ID is required.'),
  password: z.string().min(1, 'Password is required.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getRedirectPath(state: unknown, user: User): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof (state as { from: unknown }).from === 'object' &&
    (state as { from: unknown }).from !== null &&
    'pathname' in (state as { from: { pathname?: unknown } }).from
  ) {
    const pathname = (state as { from: { pathname?: unknown } }).from.pathname;
    if (typeof pathname === 'string' && pathname !== '/login') {
      return pathname;
    }
  }
  return user.role === 'ADMIN' ? '/admin' : '/portal';
}

export function LoginPage() {
  const { user, isAuthenticated, isLoading, login } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const demoUsers = env.isMockMode ? getMockUsers() : [];

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  if (!isLoading && isAuthenticated && user) {
    return <Navigate to={getRedirectPath(location.state, user)} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    try {
      const signedInUser = await login(values);
      showToast({
        title: `Welcome, ${signedInUser.fullName}`,
        message: 'You are now signed in to the UIU Lost & Found Portal.',
        variant: 'success',
      });
      navigate(getRedirectPath(location.state, signedInUser), { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('Unable to sign in right now. Please try again.');
      }
    }
  };

  const handleDemoFillAndLogin = async (identifier: string) => {
    setValue('identifier', identifier, { shouldValidate: true });
    setValue('password', 'demo1234', { shouldValidate: true });
    await onSubmit({ identifier, password: 'demo1234' });
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Sign in with UIU Account</CardTitle>
          <CardDescription>
            Access lost &amp; found reporting, claim verification, and handover chat.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="UIU Email or University ID"
              placeholder="student@uiu.ac.bd or 011221001"
              autoComplete="username"
              required
              error={errors.identifier?.message}
              {...register('identifier')}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              error={errors.password?.message}
              {...register('password')}
            />
            <Button
              type="submit"
              fullWidth
              isLoading={isSubmitting}
              leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              Sign In
            </Button>
          </form>

          {env.isMockMode && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                Mock Demo Accounts
              </p>
              <p className="text-xs text-amber-800">
                Click any account below for instant local demo sign-in (mock mode only).
              </p>
              <div className="flex flex-col gap-2">
                {demoUsers.map((demo) => (
                  <button
                    key={demo.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handleDemoFillAndLogin(demo.email)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-left text-xs hover:bg-amber-50 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span className="font-medium text-uiu-navy">
                      {demo.fullName}{' '}
                      <span className="font-normal text-slate-500">
                        ({demo.role === 'ADMIN' ? 'Admin' : 'Student/Staff'})
                      </span>
                    </span>
                    <span className="text-slate-500 truncate">{demo.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

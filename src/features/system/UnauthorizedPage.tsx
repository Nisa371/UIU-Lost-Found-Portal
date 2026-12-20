import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';

export function UnauthorizedPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card>
        <CardContent className="flex flex-col items-center p-8 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-uiu-navy">Access Denied</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your current account does not have permission to view this page. If you
            believe this is an error, please contact UIU Student Affairs.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/">
              <Button variant="outline">Return Home</Button>
            </Link>
            {isAuthenticated ? (
              <Link to="/portal">
                <Button variant="primary">Go to Portal</Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="primary">Sign In</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

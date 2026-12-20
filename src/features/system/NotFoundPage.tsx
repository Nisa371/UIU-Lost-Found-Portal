import { FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Card, CardContent } from '@/components/ui';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-12">
      <Card>
        <CardContent className="flex flex-col items-center p-8 text-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <FileQuestion className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-uiu-navy">Page Not Found</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            The page you requested does not exist or may have been moved.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link to="/">
              <Button variant="primary">Back to Home</Button>
            </Link>
            <Link to="/found">
              <Button variant="outline">Browse Found Items</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

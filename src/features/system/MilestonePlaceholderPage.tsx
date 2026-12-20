import { Badge, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';

export interface MilestonePlaceholderPageProps {
  title: string;
  description: string;
  milestone: string;
}

export function MilestonePlaceholderPage({
  title,
  description,
  milestone,
}: MilestonePlaceholderPageProps) {
  return (
    <Card>
      <CardHeader>
        <div className="mb-1">
          <Badge variant="orange" size="sm">
            Scheduled for {milestone}
          </Badge>
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  StatusBadge,
} from '@/components/feedback';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { itemService } from '@/services';

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-found-items', 'recent'],
    queryFn: () => itemService.getPublicFoundItems({ page: 1, limit: 3 }),
  });

  const handleQuickSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/found?search=${encodeURIComponent(trimmed)}` : '/found');
  };

  return (
    <div className="space-y-12">
      <section className="rounded-3xl border-b-4 border-uiu-orange bg-uiu-navy text-white p-8 sm:p-12 shadow-sm overflow-hidden relative">
        <div className="max-w-2xl space-y-5">
          <Badge variant="orange" size="md">
            United International University
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Lost something on campus? Let&rsquo;s help you find it safely.
          </h2>
          <p className="text-slate-200 text-base leading-relaxed">
            Browse general found items as a guest, or sign in with your UIU account
            to report lost/found belongings, submit verified ownership claims, and
            coordinate safe campus handover.
          </p>

          <form
            onSubmit={handleQuickSearch}
            className="flex flex-col sm:flex-row gap-2.5 pt-2"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search found items (e.g., earbuds, calculator, ID card)..."
                aria-label="Search found items"
                className="h-11 w-full rounded-lg border border-white/25 bg-uiu-navy-dark pl-9 pr-3 text-sm text-white placeholder:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uiu-orange"
              />
            </div>
            <Button type="submit" size="lg">
              Search Found
            </Button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link to="/found">
              <Button
                variant="outline-inverse"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Browse Found Items
              </Button>
            </Link>
            <Link to={isAuthenticated ? '/portal' : '/login'}>
              <Button variant="ghost-inverse">
                {isAuthenticated ? 'Go to Portal' : 'Sign In with UIU Account'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-uiu-navy">
              Recently Found on Campus
            </h3>
            <p className="text-sm text-slate-500 mt-0.5">
              Non-sensitive summary listings approved by UIU administrators.
            </p>
          </div>
          <Link
            to="/found"
            className="text-sm font-medium text-uiu-orange hover:text-uiu-orange-hover inline-flex items-center gap-1 shrink-0"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading && <LoadingSkeleton variant="card-grid" count={3} />}

        {isError && (
          <ErrorState
            message="Could not load recently found items right now."
            onRetry={() => void refetch()}
          />
        )}

        {!isLoading && !isError && data && data.data.length === 0 && (
          <EmptyState
            title="No found items published yet"
            description="Check back later or sign in to report a lost item."
          />
        )}

        {!isLoading && !isError && data && data.data.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.data.map((item) => (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                <div className="aspect-video w-full bg-slate-100 overflow-hidden">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No preview available
                    </div>
                  )}
                </div>
                <CardContent className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral" size="sm">
                      {item.category.name}
                    </Badge>
                    <StatusBadge kind="item" status={item.status} size="sm" />
                  </div>
                  <h4 className="font-semibold text-uiu-navy leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-sm text-slate-600 line-clamp-2 flex-1">
                    {item.summary}
                  </p>
                  <div className="space-y-1 text-xs text-slate-500 pt-1">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.generalLocation}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Found {item.dateFound}</span>
                    </p>
                  </div>
                  <Link to={`/found/${item.id}`} className="pt-2">
                    <Button variant="outline" size="sm" fullWidth>
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div>
          <h3 className="text-xl font-bold text-uiu-navy">
            How Claim Verification Works
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Designed to protect belongings and prevent false claims.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              icon: <Search className="h-5 w-5 text-uiu-orange" aria-hidden="true" />,
              title: 'Browse Found Listings',
              desc: 'Guests can safely search approved campus found items without exposing personal contact details.',
            },
            {
              step: '02',
              icon: <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
              title: 'Verify Ownership',
              desc: 'Signed-in Students/Staff answer the finder’s verification prompt and submit private identifying proof.',
            },
            {
              step: '03',
              icon: <MessageSquare className="h-5 w-5 text-blue-600" aria-hidden="true" />,
              title: 'Arrange Safe Handover',
              desc: 'Once approved (or resolved by Admin if disputed), coordinate pickup via in-portal chat and confirm handover.',
            },
          ].map((card) => (
            <Card key={card.step}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                    {card.icon}
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    STEP {card.step}
                  </span>
                </div>
                <h4 className="font-semibold text-uiu-navy">{card.title}</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

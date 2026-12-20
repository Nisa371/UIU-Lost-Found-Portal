import { Calendar, MessageSquare, ShieldCheck, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type { Claim } from '@/types';

export interface ClaimVerificationCardProps {
  claim: Claim;
  verificationPrompt?: string;
}

export function ClaimVerificationCard({
  claim,
  verificationPrompt,
}: ClaimVerificationCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Verification Evidence</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm">
          <div className="flex items-start gap-2.5">
            <User className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Claimant</p>
              <p className="font-semibold text-uiu-navy">
                {claim.claimant.fullName}
              </p>
              <p className="text-xs text-slate-500">
                ID: {claim.claimant.universityId}
                {claim.claimant.department ? ` \u2022 ${claim.claimant.department}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-slate-500">Submitted On</p>
              <p className="font-medium text-uiu-navy">
                {claim.createdAt.slice(0, 10)}
              </p>
            </div>
          </div>
        </div>

        {verificationPrompt && (
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-sm text-blue-950">
            <ShieldCheck
              className="h-4 w-4 text-blue-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">
                Finder&rsquo;s Verification Question
              </p>
              <p className="mt-0.5">{verificationPrompt}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Verification Answer
            </h4>
            <p className="mt-1.5 text-sm text-uiu-navy leading-relaxed bg-white rounded-lg border border-slate-200 p-3">
              {claim.verificationAnswer}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Additional Identifying Details
            </h4>
            <p className="mt-1.5 text-sm text-uiu-navy leading-relaxed bg-white rounded-lg border border-slate-200 p-3">
              {claim.identifyingDetails}
            </p>
          </div>

          {claim.proofImages.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Attached Proof Images
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {claim.proofImages.map((img) => (
                  <a
                    key={img.id}
                    href={img.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-video hover:ring-2 hover:ring-uiu-orange transition-all"
                  >
                    <img
                      src={img.thumbnailUrl ?? img.url}
                      alt={img.altText ?? 'Ownership proof'}
                      className="h-full w-full object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {claim.reviewerNotes && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-2.5 text-sm">
              <MessageSquare
                className="h-4 w-4 text-slate-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Reviewer Notes
                </p>
                <p className="mt-1 text-uiu-slate leading-relaxed">
                  {claim.reviewerNotes}
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

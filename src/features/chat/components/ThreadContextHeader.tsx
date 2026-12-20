import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/feedback';
import type { ChatThread } from '@/types';

export interface ThreadContextHeaderProps {
  thread: ChatThread;
  onBackToList?: () => void;
}

export function ThreadContextHeader({
  thread,
  onBackToList,
}: ThreadContextHeaderProps) {
  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBackToList && (
            <button
              type="button"
              onClick={onBackToList}
              aria-label="Back to conversations"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-uiu-navy">
              {thread.otherParticipant.fullName}
              {thread.otherParticipant.department && (
                <span className="ml-1.5 text-xs font-normal text-slate-500">
                  ({thread.otherParticipant.department})
                </span>
              )}
            </h3>
            <p className="truncate text-xs text-slate-500">{thread.itemTitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {thread.claimStatus && (
            <StatusBadge kind="claim" status={thread.claimStatus} size="sm" />
          )}
          <Link
            to={`/portal/items/${thread.itemId}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-uiu-navy hover:bg-slate-50"
          >
            Item <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
          {thread.claimId && (
            <Link
              to={`/portal/claims/${thread.claimId}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-uiu-navy hover:bg-slate-50"
            >
              Claim <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 bg-emerald-50/70 border-t border-emerald-100 px-4 py-2 text-xs text-emerald-900">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
        <p>
          <strong>Safe Handover Tip:</strong> Meet in a public UIU campus area
          (Library Lobby, Reception, or Student Affairs Desk) during campus hours.
        </p>
      </div>
    </div>
  );
}

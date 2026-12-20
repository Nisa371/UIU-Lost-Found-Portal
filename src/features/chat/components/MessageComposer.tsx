import { Send } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useState } from 'react';
import { Button } from '@/components/ui';

export interface MessageComposerProps {
  onSend: (body: string) => Promise<void>;
  isSending?: boolean;
}

export function MessageComposer({
  onSend,
  isSending = false,
}: MessageComposerProps) {
  const [draft, setDraft] = useState('');

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    await onSend(trimmed);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void handleSend();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-t border-slate-200 bg-white p-3"
    >
      <textarea
        rows={1}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write a message to arrange handover... (Enter to send)"
        aria-label="Write a message"
        disabled={isSending}
        className="flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-uiu-navy placeholder:text-slate-400 focus-visible:border-uiu-orange focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-uiu-orange/40 min-h-[42px] max-h-32"
      />
      <Button
        type="submit"
        size="md"
        isLoading={isSending}
        disabled={!draft.trim() || isSending}
        aria-label="Send message"
        className="shrink-0"
        leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
      >
        <span className="hidden sm:inline">Send</span>
      </Button>
    </form>
  );
}

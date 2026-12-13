'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Mail, Phone } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import api from '@/app/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CONTACT_METHOD_LABEL, type ContactMethod } from '@/lib/properties/details';

interface Inquiry {
  userId: string;
  propertyId: string;
  agentId: string;
  message: string;
  contactMethod: ContactMethod;
  inquiredAt: string;
  respondedAt: string | null;
  propertyTitle: string;
  agentName: string;
  name: string;
  email: string;
  /** Only when they asked for a call or a chat. */
  phoneNumber: string | null;
}

const SHOWN = 5;
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const keyOf = (i: Inquiry) => `${i.userId}:${i.propertyId}:${i.agentId}`;

/** Messages investors sent about the agency's listings; the ones still waiting come first (Rust API only). */
export function Inquiries({ agencyId }: { agencyId: string }) {
  const client = useQueryClient();
  const queryKey = ['inquiries', agencyId];
  const inquiries = useQuery({ queryKey, queryFn: async () => (await api.get<Inquiry[]>('/inquiry/retrieve/for-agency')).data });
  const answer = useMutation({
    mutationFn: (i: Inquiry) => api.patch(`/inquiry/update-response-time/${i.userId}/${i.propertyId}/${i.agentId}`),
    onSuccess: () => client.invalidateQueries({ queryKey }),
    onError: () => toast.error('It was not marked. Try again in a moment.'),
  });
  const [all, setAll] = React.useState(false);

  const rows = [...(inquiries.data ?? [])].sort((a, b) => Number(!!a.respondedAt) - Number(!!b.respondedAt));
  const waiting = rows.filter((i) => !i.respondedAt).length;

  return (
    <section aria-labelledby="inquiries-title">
      <h2 id="inquiries-title" className="text-xl font-semibold">
        Inquiries
        {waiting > 0 && <span className="tabular ml-2 text-base font-normal text-muted-foreground">{waiting} waiting</span>}
      </h2>
      {inquiries.isLoading ? (
        <Skeleton className="mt-4 h-24 w-full rounded-xl" />
      ) : inquiries.isError ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          Inquiries did not load.{' '}
          <Button variant="link" size="sm" className="h-auto p-0 text-foreground underline underline-offset-4" onClick={() => void inquiries.refetch()}>
            Try again
          </Button>
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed p-6 text-sm text-muted-foreground">No inquiries yet. When an investor writes about one of your listings, it appears here.</p>
      ) : (
        <>
          <ul className="mt-4 divide-y rounded-xl border bg-card">
            {rows.slice(0, all ? rows.length : SHOWN).map((i) => (
              <li key={keyOf(i)} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                <div className="min-w-0">
                  <p className="font-medium break-words">
                    {i.name} about{' '}
                    <Link href={`/details/${i.propertyId}`} className="underline underline-offset-4">
                      {i.propertyTitle}
                    </Link>
                  </p>
                  <p className="mt-1 text-sm break-words whitespace-pre-wrap">{i.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <time dateTime={i.inquiredAt}>{day.format(new Date(i.inquiredAt))}</time> · {CONTACT_METHOD_LABEL[i.contactMethod]} · Agent: {i.agentName}
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-end">
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <a href={`mailto:${i.email}?subject=${encodeURIComponent(`About ${i.propertyTitle}`)}`}>
                      <Mail aria-hidden /> {i.email}
                    </a>
                  </Button>
                  {i.phoneNumber && (
                    <Button asChild variant="outline" size="sm" className="rounded-full">
                      <a href={`tel:${i.phoneNumber.replace(/\s/g, '')}`}>
                        <Phone aria-hidden /> {i.phoneNumber}
                      </a>
                    </Button>
                  )}
                  {i.respondedAt ? (
                    <span className="flex items-center gap-1 text-sm text-positive">
                      <Check className="size-4" aria-hidden /> Answered
                    </span>
                  ) : (
                    <Button variant="ghost" size="sm" className="rounded-full" disabled={answer.isPending} onClick={() => answer.mutate(i)}>
                      Mark as answered
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {rows.length > SHOWN && (
            <Button variant="link" size="sm" className="mt-2 px-0 text-foreground underline underline-offset-4" aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? 'Show fewer' : `Show all ${rows.length}`}
            </Button>
          )}
        </>
      )}
    </section>
  );
}

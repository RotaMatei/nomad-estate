'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, X } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import api from '@/app/lib/api';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import { flagEmoji } from '@/lib/properties/filters';
import { useCountries } from '@/lib/properties/queries';
import { cn } from '@/lib/utils';

interface Answers {
  maxBudget: number | null;
  goal: string | null;
  countryIds: number[];
}

const GOALS = [
  ['YIELD', 'Rental income'],
  ['APPRECIATION', 'Value growth'],
  ['RESIDENCY', 'Residency'],
] as const;

const URL = '/user/investor-profile';

/** The optional questions an investor is shown after signing up, and can change or delete later (Rust API only). */
export function InvestorGoals({ userId }: { userId: string }) {
  const key = ['investor-profile', userId];
  const saved = useQuery({ queryKey: key, queryFn: async () => (await api.get<Answers>(URL)).data });

  return (
    <section aria-labelledby="goals-title" className="rounded-xl border bg-card p-6">
      <h2 id="goals-title" className="font-display text-2xl font-semibold">
        What are you looking for?
      </h2>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        Optional. Your answers tell us which places and listings to add next. Agencies never see them.{' '}
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
      </p>
      {saved.isLoading ? (
        <Skeleton className="mt-5 h-40 w-full" />
      ) : saved.data ? (
        <GoalsForm queryKey={key} saved={saved.data} />
      ) : (
        <p role="alert" className="mt-4 text-sm text-destructive">
          Your answers did not load. Reload the page to try again.
        </p>
      )}
    </section>
  );
}

function GoalsForm({ queryKey, saved }: { queryKey: string[]; saved: Answers }) {
  const client = useQueryClient();
  const countries = useCountries().data ?? [];
  const [budget, setBudget] = React.useState(saved.maxBudget?.toString() ?? '');
  const [goal, setGoal] = React.useState(saved.goal ?? '');
  const [ids, setIds] = React.useState(saved.countryIds);
  const hasSaved = saved.maxBudget != null || saved.goal != null || saved.countryIds.length > 0;
  const toggle = (id: number) => setIds((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

  const save = useMutation({
    mutationFn: async (answers: Answers) => (await api.put<Answers>(URL, answers)).data,
    onSuccess: (data) => {
      client.setQueryData(queryKey, data);
      const cleared = data.maxBudget == null && data.goal == null && data.countryIds.length === 0;
      if (cleared) {
        setBudget('');
        setGoal('');
        setIds([]);
      }
      toast.success(cleared ? 'Your answers were deleted' : 'Saved');
    },
    onError: () => toast.error('Your answers were not saved. Try again in a moment.'),
  });

  return (
    <form
      className="mt-5 grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({ maxBudget: budget ? Math.round(Number(budget)) : null, goal: goal || null, countryIds: ids });
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="goals-budget">Largest budget (US$)</Label>
        <Input id="goals-budget" type="number" inputMode="numeric" min={1} max={1_000_000_000} value={budget} onChange={(e) => setBudget(e.target.value)} className="max-w-56" />
      </div>

      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">What matters most</legend>
        <RadioGroup value={goal} onValueChange={setGoal} className="flex flex-wrap gap-x-6 gap-y-3">
          {GOALS.map(([value, label]) => (
            <div key={value} className="flex items-center gap-2">
              <RadioGroupItem id={`goal-${value}`} value={value} />
              <Label htmlFor={`goal-${value}`} className="font-normal">
                {label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Countries you are considering</legend>
        <div className="flex flex-wrap items-center gap-2">
          {countries
            .filter((c) => ids.includes(c.id))
            .map((c) => (
              <Button key={c.id} type="button" variant="secondary" size="sm" className="rounded-full" onClick={() => toggle(c.id)}>
                <span aria-hidden>{flagEmoji(c.code)}</span> {c.name} <X aria-hidden />
                <span className="sr-only">remove</span>
              </Button>
            ))}
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="rounded-full">
                <Plus aria-hidden /> Add a country
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-72 p-0">
              <Command>
                <CommandInput placeholder="Find a country" />
                <CommandList className="max-h-64">
                  <CommandEmpty>No country with that name.</CommandEmpty>
                  <CommandGroup>
                    {countries.map((c) => (
                      <CommandItem key={c.id} value={c.name} onSelect={() => toggle(c.id)}>
                        <span aria-hidden className="w-6 text-base leading-none">
                          {flagEmoji(c.code)}
                        </span>
                        {c.name}
                        <Check className={cn('ml-auto size-4', ids.includes(c.id) ? 'opacity-100' : 'opacity-0')} aria-hidden />
                        {ids.includes(c.id) && <span className="sr-only">selected</span>}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button type="submit" className="rounded-full" disabled={save.isPending}>
          {save.isPending ? 'Saving' : 'Save'}
        </Button>
        {hasSaved ? (
          <Button type="button" variant="ghost" className="rounded-full" disabled={save.isPending} onClick={() => save.mutate({ maxBudget: null, goal: null, countryIds: [] })}>
            Delete my answers
          </Button>
        ) : (
          <Button asChild variant="ghost" className="rounded-full">
            <Link href="/properties">Skip for now</Link>
          </Button>
        )}
      </div>
    </form>
  );
}

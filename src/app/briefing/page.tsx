import type { Metadata } from 'next';
import { Shell, withDb } from '@/components/Shell';
import { Briefing } from '@/components/Briefing';
import { getPlayer } from '@/server/session';

export const metadata: Metadata = { title: 'Welcome briefing' };

export default function Page() {
  return (
    <Shell>
      <Body />
    </Shell>
  );
}

async function Body() {
  return withDb(async () => <Briefing signedIn={Boolean(await getPlayer())} />);
}

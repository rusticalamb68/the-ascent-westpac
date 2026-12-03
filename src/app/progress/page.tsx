import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell, withDb } from '@/components/Shell';
import { ProgressReport } from '@/components/ProgressReport';
import { getPlayer } from '@/server/session';
import { progressRows, parseCut } from '@/server/progress';

export const metadata: Metadata = { title: 'My progress' };

export default function Page({ searchParams }: { searchParams: Promise<{ cut?: string }> }) {
  return (
    <Shell>
      <Progress searchParams={searchParams} />
    </Shell>
  );
}

async function Progress({ searchParams }: { searchParams: Promise<{ cut?: string }> }) {
  const { cut } = await searchParams;
  return withDb(async () => {
    const player = await getPlayer();
    if (!player) {
      return (
        <div className="wrap narrow">
          <h1>My progress</h1>
          <p style={{ marginTop: 16 }}>Your speed to competence appears here once you have joined and played.</p>
          <Link className="btn gold" href="/join">Join the expedition</Link>
        </div>
      );
    }
    const rows = await progressRows(player.id);
    return (
      <div className="wrap">
        <h1>My progress</h1>
        <p className="sub">{player.name}. Only you and the programme leads can see this page.</p>
        <ProgressReport rows={rows} cut={parseCut(cut)} action="/progress" who={player.name} />
      </div>
    );
  });
}

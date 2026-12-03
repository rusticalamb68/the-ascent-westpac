import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell, withDb } from '@/components/Shell';
import { ProgressReport } from '@/components/ProgressReport';
import { ResetPassword } from '@/components/ResetPassword';
import { isOrganiser } from '@/server/organiser';
import { progressRows, parseCut } from '@/server/progress';
import { q } from '@/server/db';

export const metadata: Metadata = { title: 'Participant report', robots: { index: false, follow: false } };

type P = { params: Promise<{ id: string }>; searchParams: Promise<{ cut?: string }> };

export default function Page(props: P) {
  return (
    <Shell>
      <Report {...props} />
    </Shell>
  );
}

async function Report({ params, searchParams }: P) {
  const { id } = await params;
  const { cut } = await searchParams;
  return withDb(async () => {
    if (!(await isOrganiser())) {
      return (
        <div className="wrap narrow">
          <h1>Participant report</h1>
          <p style={{ marginTop: 12 }}>This view is for programme leads. <Link href="/organiser">Sign in to the organiser view</Link>.</p>
        </div>
      );
    }
    const who = await q<{ name: string }>('SELECT name FROM players WHERE id = $1 AND hidden = FALSE', [id]);
    if (!who[0]) return <div className="wrap narrow"><h1>Not found</h1><p><Link href="/organiser">Back to the organiser view</Link></p></div>;
    const rows = await progressRows(id);
    return (
      <div className="wrap">
        <p className="no-print"><Link href={`/organiser${cut ? `?cut=${encodeURIComponent(cut)}` : ''}`}>All participants</Link></p>
        <h1>{who[0].name}</h1>
        <ResetPassword id={id} name={who[0].name} />
        <ProgressReport rows={rows} cut={parseCut(cut)} action={`/organiser/${id}`} who={who[0].name} csvHref={`/organiser/export?id=${id}`} />
      </div>
    );
  });
}

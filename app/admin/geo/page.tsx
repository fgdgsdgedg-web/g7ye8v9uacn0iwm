import { Header } from '@/components/Header';
import { isAdmin } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function GeoPage() {
  const ok = await isAdmin();
  if (!ok) redirect('/');
  const r = await fetch(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000' + '/api/admin/geo', { cache: 'no-store' });
  const j = await r.json().catch(() => ({ byCountry: {} }));
  const entries = Object.entries(j.byCountry || {}).sort((a: any, b: any) => b[1] - a[1]);
  return (
    <>
      <Header isAdmin />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-4 text-xl font-bold">Гео</h1>
        <div className="space-y-2">
          {entries.map(([c, n]: any) => (
            <div key={c} className="flex justify-between rounded-xl border border-[var(--border)] p-3">
              <span>{c}</span>
              <span className="font-medium">{n}</span>
            </div>
          ))}
          {entries.length === 0 && <p className="text-muted">Нет данных</p>}
        </div>
      </main>
    </>
  );
}

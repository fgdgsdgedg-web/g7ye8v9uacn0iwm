import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

async function getPartners(): Promise<any[]> {
  const raw = await redis('get', 'partners');
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export default async function PartnersPage() {
  const session = await getSession();
  const admin = await isAdmin();
  const partners = await getPartners();

  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="relative mx-auto max-w-4xl px-4 py-8">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-live opacity-50" />
        <h1 className="mb-2 font-display text-2xl font-bold">Партнёры</h1>
        <p className="mb-8 text-sm text-muted">Сообщество и коллаборации</p>
        {partners.length === 0 ? (
          <div className="glass rounded-2xl py-16 text-center text-sm text-muted">Партнёры появятся здесь</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {partners.map((p: any, i: number) => (
              <a
                key={i}
                href={p.link || '#'}
                target="_blank"
                rel="noreferrer"
                className="glass glow-border flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-elevated ring-2 ring-purple-500/20">
                  {p.logo ? <img src={p.logo} alt="" className="h-full w-full object-cover" /> : <span className="text-lg opacity-40">◆</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold" style={{ color: p.color || undefined }}>{p.name}</span>
                    <span className="text-purple-400/60">⟷</span>
                    <span className="text-sm text-muted">{p.partnerName || 'Partner'}</span>
                  </div>
                  {p.tag && <p className="mt-0.5 text-[11px] text-muted">{p.tag}</p>}
                </div>
              </a>
            ))}
          </div>
        )}
      </main>
    </>
  );
}

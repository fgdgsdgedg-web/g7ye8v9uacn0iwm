import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { getPartners } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function PartnersPage() {
  const session = await getSession();
  const admin = await isAdmin();
  const partners = await getPartners();

  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-purple-100">Партнёры</h1>
        {partners.length === 0 && (
          <p className="text-sm text-muted">Пока пусто — добавь в админке</p>
        )}
        <div className="space-y-3">
          {partners.map((p: any) => (
            <a
              key={p.id}
              href={p.link || '#'}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-purple-400/40"
            >
              {p.logo ? (
                <img src={p.logo} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/20 text-sm">
                  {(p.partnerName || p.name || '?').slice(0, 2)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-medium" style={{ color: p.color || undefined }}>
                  {p.ownerName ? p.ownerName + ' × ' : ''}{p.partnerName || p.name}
                </div>
                {p.title && <div className="text-xs text-purple-300">{p.title}</div>}
                {p.link && <div className="truncate text-[11px] text-muted">{p.link}</div>}
              </div>
            </a>
          ))}
        </div>
      </main>
    </>
  );
}

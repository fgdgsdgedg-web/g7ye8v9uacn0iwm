import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { listUsers } from '@/lib/store';
import { formatMoney, maskNick } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function TopPage() {
  const session = await getSession();
  const admin = await isAdmin();
  const users = (await listUsers())
    .filter(u => !u.banned)
    .sort((a, b) => (b.deposit + b.balance) - (a.deposit + a.balance))
    .slice(0, 50);

  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="relative mx-auto max-w-3xl px-4 py-8">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-live opacity-50" />
        <h1 className="mb-2 font-display text-2xl font-bold">Топ</h1>
        <p className="mb-6 text-sm text-muted">По балансу и депозиту · ник частично скрыт</p>
        <div className="space-y-2">
          {users.length === 0 && (
            <div className="glass rounded-2xl py-12 text-center text-sm text-muted">Пока никого нет</div>
          )}
          {users.map((u, i) => (
            <div key={u.tgId} className="glass flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:border-purple-500/20">
              <span className={"w-7 text-center font-display text-sm font-bold " + (i < 3 ? 'text-purple-300' : 'text-muted')}>
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  {u.role?.crown && <span className="crown-glow text-sm">👑</span>}
                  <span className={"truncate text-sm font-medium " + (u.role?.crown ? 'crown-glow' : '')} style={{ color: u.role?.color || undefined }}>
                    {maskNick(u.nick)}
                  </span>
                </div>
              </div>
              <div className="text-right text-xs">
                <div className="font-mono text-purple-300">{formatMoney(u.balance)}</div>
                <div className="text-muted">деп. {formatMoney(u.deposit)}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

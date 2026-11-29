import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { getUser } from '@/lib/store';
import { notFound } from 'next/navigation';
import { iconMeta } from '@/lib/icons';

export const dynamic = 'force-dynamic';

export default async function PublicProfile({ params }: { params: { tgId: string } }) {
  const session = await getSession();
  const admin = await isAdmin();
  const user = await getUser(params.tgId);
  if (!user) notFound();

  const icons = user.role?.icons || [];
  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center gap-4">
            {user.avatar && <img src={user.avatar} alt="" className="h-16 w-16 rounded-2xl object-cover" />}
            <div>
              <h1 className="text-xl font-bold">{user.nick}</h1>
              <p className="text-xs text-muted">{user.tgId}</p>
              <div className="mt-2 flex gap-1">
                {icons.map(id => {
                  const m = iconMeta(id);
                  return <span key={id} title={m.label} style={{ color: m.color }}><span className="inline-block h-4 w-4" dangerouslySetInnerHTML={{ __html: m.svg }} /></span>;
                })}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>Покупок: {(user as any).purchaseCount || 0}</div>
            <div>Стрик: {(user as any).streak || 0}</div>
            <div>Рефералов: {user.refCount || 0}</div>
            <div>Депозит: ${user.deposit?.toFixed(2) || '0.00'}</div>
          </div>
        </div>
      </main>
    </>
  );
}

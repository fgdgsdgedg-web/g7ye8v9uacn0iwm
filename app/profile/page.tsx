import { redirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { getUser, listOrders } from '@/lib/store';
import { ProfileClient } from './ProfileClient';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect('/login');
  const admin = await isAdmin();
  const user = await getUser(session.tgId);
  const orders = await listOrders(session.tgId, 30);

  return (
    <>
      <Header nick={session.nick} isAdmin={admin} />
      <main className="relative mx-auto max-w-2xl px-4 py-8">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-live opacity-60" />
        <h1 className="mb-6 font-display text-2xl font-bold">Профиль</h1>
        <ProfileClient
          tgId={session.tgId}
          nick={user?.nick || session.nick}
          avatar={user?.avatar}
          balance={user?.balance || 0}
          deposit={user?.deposit || 0}
          role={user?.role}
          orders={orders}
          isOwner={session.tgId === process.env.TELEGRAM_ADMIN_ID}
        />
      </main>
    </>
  );
}

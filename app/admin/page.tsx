import { redirect } from 'next/navigation';
import { isAdmin, getSession } from '@/lib/auth';
import { listUsers, listProducts, getLogs, getSettings, listVisitors } from '@/lib/store';
import { Header } from '@/components/Header';
import { AdminClient } from './AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const ok = await isAdmin();
  if (!ok) redirect('/');

  const session = await getSession();
  const users = await listUsers();
  const products = await listProducts();
  const logs = await getLogs(100);
  const settings = await getSettings();
  const visitors = await listVisitors();

  return (
    <>
      <Header nick={session?.nick} isAdmin />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-purple-300">Админ-панель</h1>
        <AdminClient
          users={users}
          products={products}
          logs={logs}
          settings={settings}
          visitors={visitors}
        />
      </main>
    </>
  );
}

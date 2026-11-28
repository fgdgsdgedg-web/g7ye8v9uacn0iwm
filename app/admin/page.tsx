import { redirect } from 'next/navigation';
import { isAdmin, getSession } from '@/lib/auth';
import { listUsers, listProducts, getLogs, getSettings, listVisitors, getPartners } from '@/lib/store';
import { Header } from '@/components/Header';
import { AdminClient } from './AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const ok = await isAdmin();
  if (!ok) redirect('/');

  const session = await getSession();
  const users = await listUsers();
  const products = await listProducts();
  const logs = await getLogs(150);
  const settings = await getSettings();
  const visitors = await listVisitors();
  const partners = await getPartners();

  return (
    <>
      <Header nick={session?.nick} isAdmin />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 bg-gradient-to-r from-purple-200 to-fuchsia-300 bg-clip-text text-2xl font-bold text-transparent">
          Админ-панель
        </h1>
        <AdminClient
          users={users}
          products={products}
          logs={logs}
          settings={settings}
          visitors={visitors}
          partners={partners}
        />
      </main>
    </>
  );
}

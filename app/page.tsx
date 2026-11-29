import { Header } from '@/components/Header';
import { ProductCard } from '@/components/ProductCard';
import { getSession, isAdmin } from '@/lib/auth';
import { listProducts, getSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSession();
  const admin = await isAdmin();
  const products = (await listProducts()).filter(p => p.enabled && !p.isAuction && !(p as any).auctionId);
  const settings = await getSettings();

  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {settings.banner?.enabled && settings.banner.text && (
          <div className="mb-6 rounded-2xl border border-purple-500/20 bg-purple-500/10 px-4 py-3 text-center text-sm text-purple-200">
            {settings.banner.link ? (
              <a href={settings.banner.link} target="_blank" rel="noreferrer" className="hover:underline">
                {settings.banner.text}
              </a>
            ) : (
              settings.banner.text
            )}
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Каталог
          </h1>
          <p className="mt-1 text-sm text-muted">
            Легальные цифровые товары. Оплата с баланса или криптой.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="glass flex flex-col items-center justify-center gap-3 rounded-2xl py-20 text-center">
            <p className="text-muted">Товаров пока нет</p>
            <p className="text-xs text-muted">Админ может добавить их в панели</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

import { notFound, redirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { getProduct, getUser } from '@/lib/store';
import { formatMoney } from '@/lib/utils';
import { BuyButton } from './BuyButton';
import { ProductGallery } from '@/components/ProductGallery';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product || !product.enabled) notFound();

  const session = await getSession();
  const admin = await isAdmin();
  const user = session ? await getUser(session.tgId) : null;
  const free = product.price <= 0;

  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="glass glow-border overflow-hidden rounded-2xl">
          <ProductGallery images={product.images?.length ? product.images : (product.image ? [product.image] : [])} title={product.title} />
          <div className="space-y-4 p-6">
            <h1 className="text-2xl font-bold">{product.title}</h1>
            <p className="text-sm text-muted whitespace-pre-wrap">{product.description}</p>
            <div className="flex items-center justify-between">
              <span className={`text-xl font-bold ${free ? 'text-green-400' : 'text-purple-300'}`}>
                {free ? 'Бесплатно' : formatMoney(product.price)}
              </span>
              <span className="text-xs text-muted">{product.sales || 0} продаж</span>
            </div>
            {!session ? (
              <a href="/login" className="block rounded-xl bg-purple-600 py-3 text-center text-sm font-semibold hover:bg-purple-500">
                Войти чтобы купить
              </a>
            ) : (
              <BuyButton
                productId={product.id}
                price={product.price}
                balance={user?.balance || 0}
                banned={!!user?.banned}
              />
            )}
          </div>
        </div>
      </main>
    </>
  );
}

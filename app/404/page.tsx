import Link from 'next/link';

export default function Custom404() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass glow-border max-w-md rounded-3xl p-10 animate-slide-up">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-600/15 text-3xl text-purple-400">
          404
        </div>
        <h1 className="text-xl font-bold tracking-tight">Страница не найдена</h1>
        <p className="mt-2 text-sm text-muted">
          Такой страницы нет или у тебя нет доступа.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-semibold transition hover:bg-purple-500"
        >
          На главную
        </Link>
      </div>
    </div>
  );
}

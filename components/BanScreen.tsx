'use client';

export function BanScreen({ reason }: { reason: string }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black p-6">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl border border-red-500/40 bg-[#12060a] p-8 text-center shadow-[0_0_80px_rgba(220,38,38,0.25)]">
        <div className="mb-4 text-4xl font-bold tracking-tight text-red-400">Доступ закрыт</div>
        <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-red-100/90">
          {reason || 'Ваш аккаунт заблокирован'}
        </p>
      </div>
    </div>
  );
}

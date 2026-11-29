import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, listProducts, getSettings, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST() {
  try {
    await requireAdmin();
    const users = await listUsers();
    const products = await listProducts();
    const sett = (await getSettings()) as any;

    const now = Date.now();
    const online = users.filter(u => now - (u.lastSeen || 0) < 5 * 60 * 1000).length;
    const totalBal = users.reduce((a, u) => a + (Number(u.balance) || 0), 0);
    const totalDep = users.reduce((a, u) => a + (Number(u.deposit) || 0), 0);
    const banned = users.filter(u => u.banned).length;
    const verified = users.filter(u => (u.role?.icons || []).includes('check') || (u.role?.icons || []).includes('verified')).length;

    const text =
      `Статистика\n` +
      `Юзеры: ${users.length}\n` +
      `Онлайн: ${online}\n` +
      `Баны: ${banned}\n` +
      `Вериф: ${verified}\n` +
      `Баланс: $${totalBal.toFixed(2)}\n` +
      `Депозит: $${totalDep.toFixed(2)}\n` +
      `Товары: ${products.length}`;

    const chatId = sett.statsChatId || sett.channelId;
    if (chatId) {
      const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
      });
    }

    await addLog({ actor: 'system', action: 'daily_stats', meta: { users: users.length, online, totalBal, totalDep } });
    return NextResponse.json({ ok: true, stats: { users: users.length, online, totalBal, totalDep, banned, verified } });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

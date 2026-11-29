import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listUsers, listProducts, getSettings, addLog } from '@/lib/store';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    // Allow cron via secret or admin
    const secret = req.nextUrl.searchParams.get('secret') || req.headers.get('x-cron-secret');
    const cronOk = secret && secret === process.env.CRON_SECRET;
    if (!cronOk) {
      await requireAdmin();
    }

    const users = await listUsers();
    const products = await listProducts();
    const sett = (await getSettings()) as any;

    const now = Date.now();
    const online = users.filter(u => now - (u.lastSeen || 0) < 5 * 60 * 1000).length;
    const totalBal = users.reduce((a, u) => a + (Number(u.balance) || 0), 0);
    const totalDep = users.reduce((a, u) => a + (Number(u.deposit) || 0), 0);
    const banned = users.filter(u => u.banned).length;
    const verified = users.filter(u => (u.role?.icons || []).includes('check') || (u.role?.icons || []).includes('verified')).length;
    const todayPurchases = 0; // extend later from logs if needed

    const text =
      `<b>📊 Furry Market · Daily Stats</b>\n` +
      `\n` +
      `👥 Users: <b>${users.length}</b>\n` +
      `🟢 Online (5m): <b>${online}</b>\n` +
      `🚫 Banned: <b>${banned}</b>\n` +
      `✅ Verified: <b>${verified}</b>\n` +
      `\n` +
      `💰 Balance total: <b>$${totalBal.toFixed(2)}</b>\n` +
      `💳 Deposit total: <b>$${totalDep.toFixed(2)}</b>\n` +
      `\n` +
      `🛒 Products: <b>${products.length}</b>`;

    const chatId = sett.statsChatId;
    if (chatId) {
      const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
      if (botToken) {
        await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
        });
      }
    }

    await addLog({ actor: cronOk ? 'cron' : 'system', action: 'daily_stats', meta: { users: users.length, online, totalBal, totalDep } });
    return NextResponse.json({ ok: true, stats: { users: users.length, online, totalBal, totalDep, banned, verified } });
  } catch (e) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { redis } from '@/lib/redis';
import { getLogs, addLog } from '@/lib/store';
import { sendTelegram, adminTgId } from '@/lib/telegram';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json().catch(() => ({}));
    const logs = await getLogs(2000);
    const html =
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>logs</title></head><body><pre>' +
      logs
        .map(
          l =>
            `[${l.at ? new Date(l.at).toISOString() : ''}] ${l.actor} · ${l.action} · ${JSON.stringify(l.meta || {})}`
        )
        .join('\n') +
      '</pre></body></html>';

    if (body.sendTg !== false) {
      const admin = adminTgId();
      if (admin) {
        await sendTelegram(admin, `Отчёт логов: ${logs.length} записей. Очистка: ${body.clear ? 'да' : 'нет'}.\n(Файл HTML слишком большой для TG — сохрани с сайта.)`);
      }
    }

    if (body.clear) {
      await redis('del', 'logs');
      await addLog({ actor: 'owner', action: 'logs_cleared', meta: { count: logs.length } });
    }

    return NextResponse.json({
      ok: true,
      count: logs.length,
      html: body.returnHtml ? html : undefined
    });
  } catch {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
}

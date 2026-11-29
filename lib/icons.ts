export const ROLE_ICONS: Record<string, { label: string; color: string; symbol: string }> = {
  crown: { label: 'Корона', color: '#fbbf24', symbol: '◆' },
  helper: { label: 'Хелпер', color: '#34d399', symbol: '⚒' },
  partner: { label: 'Партнёр', color: '#60a5fa', symbol: '✦' },
  advertiser: { label: 'Рекламщик', color: '#f472b6', symbol: '◈' },
  donator: { label: 'Донатер', color: '#fb923c', symbol: '♥' },
  coder: { label: 'Кодер', color: '#a78bfa', symbol: '</>' },
  root: { label: 'ROOT', color: '#ef4444', symbol: '■' },
  star: { label: 'Топ-1', color: '#fde047', symbol: '★' },
  rater: { label: 'Ратер', color: '#f97316', symbol: '⚡' },
  traffer: { label: 'Траффер', color: '#22d3ee', symbol: '↗' },
  seller: { label: 'Селлер', color: '#a3e635', symbol: '▣' },
  buyer: { label: 'Баер', color: '#38bdf8', symbol: '◇' },
  vip: { label: 'VIP', color: '#e879f9', symbol: '♛' },
  moderator: { label: 'Модер', color: '#4ade80', symbol: '◈' },
  support: { label: 'Саппорт', color: '#2dd4bf', symbol: '◎' },
  designer: { label: 'Дизайнер', color: '#f0abfc', symbol: '✦' },
  media: { label: 'Медиа', color: '#fb7185', symbol: '▶' },
  scout: { label: 'Скаут', color: '#94a3b8', symbol: '◎' },
  legend: { label: 'Легенда', color: '#fbbf24', symbol: '★' },
  newbie: { label: 'Новичок', color: '#a1a1aa', symbol: '·' },
  verified: { label: 'Вериф', color: '#34d399', symbol: '✓' },
  early: { label: 'Early', color: '#818cf8', symbol: '◇' },
  bot: { label: 'Бот', color: '#64748b', symbol: '▣' },
  og: { label: 'OG', color: '#f59e0b', symbol: '◆' },
  ghost: { label: 'Ghost', color: '#cbd5e1', symbol: '○' }
};

export function iconMeta(id: string) {
  return ROLE_ICONS[id] || { label: id, color: '#c4b5fd', symbol: '•' };
}

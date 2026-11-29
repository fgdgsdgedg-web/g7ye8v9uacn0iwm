export const ROLE_ICONS: Record<string, { label: string; color: string; symbol: string }> = {
  crown: { label: 'Корона', color: '#fbbf24', symbol: '◆' },
  helper: { label: 'Хелпер', color: '#34d399', symbol: '⚒' },
  partner: { label: 'Партнёр', color: '#60a5fa', symbol: '✦' },
  advertiser: { label: 'Рекламщик', color: '#f472b6', symbol: '◈' },
  donator: { label: 'Донатер', color: '#fb923c', symbol: '♥' },
  coder: { label: 'Кодер', color: '#a78bfa', symbol: '</>' },
  root: { label: 'ROOT', color: '#ef4444', symbol: '■' },
  star: { label: 'Топ-1', color: '#fde047', symbol: '★' }
};

export function iconMeta(id: string) {
  return ROLE_ICONS[id] || { label: id, color: '#c4b5fd', symbol: '•' };
}

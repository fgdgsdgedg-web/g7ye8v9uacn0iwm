export const ROLE_ICONS: Record<string, { label: string; color: string; svg: string }> = {
  crown: { label: 'Корона', color: '#fbbf24', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/></svg>' },
  helper: { label: 'Хелпер', color: '#34d399', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1 15l-4-4 1.4-1.4 2.6 2.6 6.6-6.6L19 9l-8 8z"/></svg>' },
  partner: { label: 'Партнёр', color: '#60a5fa', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.7 0 3-1.3 3-3s-1.3-3-3-3-3 1.3-3 3 1.3 3 3 3zm-8 0c1.7 0 3-1.3 3-3S9.7 5 8 5 5 6.3 5 8s1.3 3 3 3zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5c0-2.3-4.7-3.5-7-3.5zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 1.9 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z"/></svg>' },
  star: { label: 'Топ', color: '#fde047', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7z"/></svg>' },
  check: { label: 'Галочка', color: '#22d3ee', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>' },
  verified: { label: 'Вериф', color: '#34d399', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4zm-1 16l-4-4 1.4-1.4 2.6 2.6 6.6-6.6L19 9l-8 8z"/></svg>' },
  vip: { label: 'VIP', color: '#e879f9', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6 4.6 2.3 7L12 17.8 5.7 21l2.3-7-6-4.6h7.6z"/></svg>' },
  gold: { label: 'Gold', color: '#fbbf24', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>' },
  silver: { label: 'Silver', color: '#c0c0c0', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>' },
  bronze: { label: 'Bronze', color: '#cd7f32', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>' },
  fire: { label: 'Fire', color: '#ef4444', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 23c-4.4 0-8-3.1-8-7 0-2.4 1.2-4.5 3-5.7.3 2.2 1.5 4.1 3.2 5.2.2-2.3.8-4.5 1.8-6.5 1.5 1.5 2.5 3.5 2.8 5.7 1.8-1.1 3-2.9 3.2-5 .1.3.1.6.1.9 0 3.9-3.6 7-8.1 7z"/></svg>' },
  heart: { label: 'Heart', color: '#fb7185', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.4l-1.5-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.5 11.6L12 21.4z"/></svg>' },
  shield: { label: 'Shield', color: '#86efac', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4z"/></svg>' },
  rocket: { label: 'Rocket', color: '#c4b5fd', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8 6 6 10 6 14l4 2 2 4c4 0 8-2 12-6-4-4-8-6-12-6zm0 10a2 2 0 110-4 2 2 0 010 4z"/></svg>' },
  diamond: { label: 'Diamond', color: '#a5f3fc', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2l-4 6 10 14L22 8l-4-6H6zm6 16L4.5 8h15L12 18z"/></svg>' },
  newbie: { label: 'Новичок', color: '#a1a1aa', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>' },
  seller: { label: 'Селлер', color: '#a3e635', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.6L5.2 14c-.1.3-.2.6-.2 1 0 1.1.9 2 2 2h12v-2H7.4c-.1 0-.2-.1-.2-.2v-.1l.9-1.7h7.4c.8 0 1.4-.4 1.7-1l3.9-7-1.7-1-3.9 7H6.2l-.9-2H1z"/></svg>' },
  moderator: { label: 'Модер', color: '#4ade80', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4zm0 10.99h7c-.5 4.1-2.9 7.8-7 8.9V12H5V6.3l7-3.1v8.79z"/></svg>' }
};

  coder: { label: 'Кодер', color: '#a78bfa', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/></svg>' },

  rater: { label: 'Ратер', color: '#f97316', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7z"/></svg>' },

  traffer: { label: 'Траффер', color: '#22d3ee', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6l2.3 2.3-4.9 4.9-4-4L2 16.6 3.4 18l6-6 4 4 6.3-6.3L22 12V6z"/></svg>' },

  advertiser: { label: 'Рекламщик', color: '#f472b6', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>' },

  donator: { label: 'Донатер', color: '#fb923c', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.4l-1.5-1.3C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.5 11.6L12 21.4z"/></svg>' },

  buyer: { label: 'Баер', color: '#38bdf8', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zM7.2 14.8l.1-.3.9-1.7h7.4c.8 0 1.4-.4 1.7-1l3.9-7-1.7-1-3.9 7H6.2L4.3 2H1v2h2l3.6 7.6L5.2 14c-.1.3-.2.6-.2 1 0 1.1.9 2 2 2h12v-2H7.4c-.1 0-.2-.1-.2-.2z"/></svg>' },

  support: { label: 'Саппорт', color: '#2dd4bf', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1c-4.97 0-9 4.03-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h-4v8h3c1.66 0 3-1.34 3-3v-7c0-4.97-4.03-9-9-9z"/></svg>' },

  designer: { label: 'Дизайнер', color: '#f0abfc', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>' },

export function iconMeta(id: string) {
  return ROLE_ICONS[id] || { label: id, color: '#c4b5fd', svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>' };
}

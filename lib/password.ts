import bcrypt from 'bcryptjs';

const WEAK = new Set([
  'password','password1','12345678','123456789','qwerty123','admin123','iloveyou',
  '11111111','00000000','abcdefgh','abcdefg1','passw0rd','letmein1','welcome1',
  'monkey123','dragon123','master123','login123','princess','football','baseball',
  'qwertyui','1q2w3e4r','zaq12wsx','password!','pass1234','test1234','user1234'
]);

export function passwordScore(pw: string): { score: number; label: string; tips: string[] } {
  const tips: string[] = [];
  let score = 0;
  if (pw.length >= 8) score += 1; else tips.push('Минимум 8 символов');
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1; else tips.push('Буквы верхнего и нижнего регистра');
  if (/\d/.test(pw)) score += 1; else tips.push('Хотя бы одна цифра');
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1; else tips.push('Спецсимвол (!@#…)');
  if (WEAK.has(pw.toLowerCase()) || /^(.)\1+$/.test(pw)) {
    score = 0;
    tips.unshift('Слишком простой / слитый пароль');
  }
  const labels = ['Очень слабый', 'Слабый', 'Средний', 'Хороший', 'Сильный', 'Отличный'];
  return { score, label: labels[Math.min(score, 5)], tips };
}

export function isPasswordAllowed(pw: string): { ok: boolean; error?: string } {
  if (pw.length < 8) return { ok: false, error: 'Минимум 8 символов' };
  if (pw.length > 64) return { ok: false, error: 'Слишком длинный' };
  if (WEAK.has(pw.toLowerCase())) return { ok: false, error: 'Пароль из списка слабых' };
  if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) return { ok: false, error: 'Нужны буквы и цифры' };
  if (/^(.)\1+$/.test(pw)) return { ok: false, error: 'Слишком простой пароль' };
  return { ok: true };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  // legacy sha256 salt format skip — require bcrypt
  if (!hash.startsWith('$2')) return false;
  return bcrypt.compare(password, hash);
}

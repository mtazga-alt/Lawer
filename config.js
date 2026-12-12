// ===== إعدادات تطبيق المحامي =====
// عدّل السطرين الأولين فقط ببيانات مشروعك في Supabase:
//   Supabase > Project Settings > API (أو Data API)
window.APP_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR-ANON-OR-PUBLISHABLE-KEY',

  // اسم مخزن الملفات (لا تغيّره إلا لو غيّرته في Supabase)
  STORAGE_BUCKET: 'files',

  // المفتاح العام للإشعارات (يقابله مفتاح خاص يوضع في Supabase Secrets فقط)
  VAPID_PUBLIC_KEY: 'BJJ-W5dWlWWCknzjc4iMO8QpCqAClvgTJJ7TC9cFC6YuMvl39J-N0rb8mW5rr5EEGIrIESlUb7RqCkMZEw9okDY',
}

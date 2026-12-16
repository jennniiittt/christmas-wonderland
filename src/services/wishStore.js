import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './wishConfig.js';
import { getLanguage } from '../i18n/index.js';

export async function saveSharedWish(nickname, wish) {
  nickname = nickname.trim();
  wish = wish.trim();
  if (!wish || wish.length > 80) throw new Error('Please write a wish (up to 80 characters).');
  if (nickname.length > 24) throw new Error('Please keep your nickname within 24 characters.');
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')) {
    throw new Error('The wish mailbox is not connected yet. Please try again later.');
  }
  try {
    const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/christmas_wishes`, {
      method: 'POST',
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ nickname: nickname || null, wish, language: getLanguage() }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    console.warn('[wonderland] wish request failed:', error.message);
    throw new Error('Your wish could not be saved. Please try again.');
  }
}

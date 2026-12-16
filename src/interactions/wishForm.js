import { bindText } from '../i18n/index.js';
import { saveSharedWish } from '../services/wishStore.js';

// Both the 3D and lightweight versions use the exact same submission flow.
export function connectWishForm({ onSaved, onCancel, signal, onAnimationError }) {
  const form = document.getElementById('wishForm');
  const input = document.getElementById('wishInput');
  const nickname = document.getElementById('wishNickname');
  const status = document.getElementById('wishStatus');
  const submit = form.querySelector('button[type="submit"]');
  const cancel = document.getElementById('wishCancel');
  let busy = false;
  function reset() { form.reset(); bindText(status, ''); }
  function lock(value) {
    busy = value;
    submit.disabled = cancel.disabled = input.readOnly = nickname.readOnly = value;
    form.setAttribute('aria-busy', String(value));
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const wish = input.value.trim();
    if (!wish) { bindText(status, 'Please write a wish (up to 80 characters).'); input.focus(); return; }
    lock(true);
    bindText(status, 'Sending your wish…');
    try { await saveSharedWish(nickname.value, wish); }
    catch (error) { bindText(status, error.message); lock(false); return; }
    bindText(status, '');
    try { await onSaved(wish); }
    catch (error) { console.error('[wonderland] saved wish animation failed', error); onAnimationError?.(); }
    finally { reset(); lock(false); }
  }, { signal });
  cancel.addEventListener('click', () => { if (!busy) onCancel(); }, { signal });
  return { reset, get busy() { return busy; } };
}

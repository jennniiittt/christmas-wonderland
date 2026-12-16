import ko from './ko.js';
const KEY = 'cw-language-v1';
let language = 'en';
try { if (localStorage.getItem(KEY) === 'ko') language = 'ko'; } catch {}
const bindings = new Map();
export const getLanguage = () => language;
export function t(source) {
  if (language !== 'ko' || !source) return source;
  if (Object.hasOwn(ko, source)) return ko[source];
  const progress = source.match(/^(Locked — )?(\d+) \/ (\d+) magical gifts discovered( — open them all to unlock this one)?$/);
  if (progress) return `${progress[1] ? '잠겨 있어요 · ' : ''}${progress[2]} / ${progress[3]}개의 마법 선물 발견${progress[4] ? ' — 모두 찾으면 이 선물이 열려요!' : ''}`;
  for (const [suffix, korean] of [[' — open it again',' · 다시 열어 보기'], [' — again',' · 다시 보기'], [' (locked)',' (잠김)']]) {
    if (source.endsWith(suffix)) return t(source.slice(0, -suffix.length)) + korean;
  }
  return source;
}
export function bindText(el, source) {
  if (!el) return;
  const record = bindings.get(el) || {};
  record.text = source;
  bindings.set(el, record);
  el.textContent = t(source);
  if (el.dataset.cwSplit === 'true') el.setAttribute('aria-label', t(source));
}
export function bindAttr(el, name, source) {
  if (!el) return;
  const record = bindings.get(el) || {};
  (record.attrs ||= {})[name] = source;
  bindings.set(el, record);
  el.setAttribute(name, t(source));
}
export function setLanguage(next) {
  language = next === 'ko' ? 'ko' : 'en';
  try { localStorage.setItem(KEY, language); } catch {}
  document.documentElement.lang = language;
  document.title = t('Christmas Wonderland');
  for (const [el, record] of bindings) {
    if (!el.isConnected) { bindings.delete(el); continue; }
    if (record.text !== undefined) {
      el.textContent = t(record.text);
      if (el.dataset.cwSplit === 'true') el.setAttribute('aria-label', t(record.text));
    }
    for (const [name, source] of Object.entries(record.attrs || {})) el.setAttribute(name, t(source));
  }
  for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
}
export function bindCard(root) {
  for (const el of bindings.keys()) if (!el.isConnected) bindings.delete(el);
  for (const el of root.querySelectorAll('.card__kicker, .card__title, .greeting__title, .card__text, .card__sig, .envelope__paper, .card__actions button')) bindText(el, el.textContent);
}
export function initLanguage() {
  for (const el of document.querySelectorAll('[data-i18n]')) bindText(el, el.textContent.trim());
  for (const el of document.querySelectorAll('[data-i18n-attrs]')) {
    for (const attr of el.dataset.i18nAttrs.split(' ')) bindAttr(el, attr, el.getAttribute(attr));
  }
  for (const button of document.querySelectorAll('[data-language]')) button.addEventListener('click', () => setLanguage(button.dataset.language));
  setLanguage(language);
}

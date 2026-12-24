import type { App } from '../app';
import type { Store } from '../data/store';
import type { Connection } from '../data/types';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export function openSlip(id: 'add' | 'settings') {
  closeSlips();
  const slip = $(id);
  slip.inert = false;
  slip.classList.add('on');
  // Focus straight away: iPhones only bring up the keyboard during the tap itself.
  slip.querySelector('input')?.focus({ preventScroll: true });
}

export function closeSlips(): boolean {
  const open = document.querySelector<HTMLElement>('.slip.on');
  if (!open) return false;
  (document.activeElement as HTMLElement | null)?.blur();
  open.classList.remove('on');
  open.inert = true;
  return true;
}

/** The phone code is the address and key packed into one line, so there is only one thing to paste. */
const PREFIX = 'snapshot:';
export const packCode = (c: Connection) => PREFIX + btoa(JSON.stringify([c.url, c.key]));
export function unpackCode(text: string): Connection | null {
  if (!text.startsWith(PREFIX)) return null;
  try {
    const [url, key] = JSON.parse(atob(text.slice(PREFIX.length)));
    return typeof url === 'string' && typeof key === 'string' ? { url, key } : null;
  } catch {
    return null;
  }
}

export function setUpSlips(app: App, store: Store | null) {
  for (const b of document.querySelectorAll<HTMLElement>('[data-close]')) b.onclick = () => closeSlips();

  const text = $<HTMLInputElement>('add-text');
  const star = $<HTMLInputElement>('add-star');
  $('tab-add').onclick = () => openSlip('add');
  $<HTMLFormElement>('add').onsubmit = (e) => {
    e.preventDefault();
    const value = text.value.trim();
    if (!value) return;
    closeSlips();
    app.add(value, star.checked);
    text.value = '';
    star.checked = false;
  };

  const status = $('settings-status');
  const url = $<HTMLInputElement>('settings-url');
  const key = $<HTMLInputElement>('settings-key');
  const save = $<HTMLButtonElement>('settings-save');
  const phone = $<HTMLButtonElement>('settings-phone');
  const describe = () => {
    status.textContent = !store
      ? 'This is the demo, so there is nothing to connect.'
      : store.connected
        ? 'Connected. Paste a new address and key to change it.'
        : 'Paste the address and key from your Google script. The README shows where they are.';
    phone.hidden = !store?.connected;
    save.disabled = !store;
  };
  const settings = () => {
    describe();
    openSlip('settings');
  };
  $('tab-settings').onclick = settings;
  app.onConnect = settings;

  $<HTMLFormElement>('settings').onsubmit = async (e) => {
    e.preventDefault();
    if (!store) return;
    const code = unpackCode(url.value.trim());
    const next = code ?? { url: url.value.trim(), key: key.value.trim() };
    if (!next.key) {
      status.textContent =
        code === null && url.value.startsWith(PREFIX)
          ? 'That code looks cut off. Copy it again.'
          : 'The key is missing.';
      return;
    }
    save.disabled = true;
    status.textContent = 'Connecting...';
    try {
      await store.connect(next.url, next.key);
      url.value = key.value = '';
      closeSlips();
      void app.print();
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      status.textContent = /key|address|script/i.test(message)
        ? message
        : "Couldn't reach your script. Check the address, and that it's deployed with access set to Anyone.";
    } finally {
      save.disabled = false;
    }
  };
  phone.onclick = async () => {
    if (!store?.connection) return;
    try {
      await navigator.clipboard.writeText(packCode(store.connection));
      status.textContent =
        'Copied. Send it to yourself, then paste it in the first box on your phone. It works like a password.';
    } catch {
      status.textContent = "Couldn't copy. Paste the address and key on your phone instead.";
    }
  };
}

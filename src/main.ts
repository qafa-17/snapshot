import './styles.css';
import { App, type Source } from './app';
import { demoFeed } from './data/demo';
import { Store } from './data/store';
import { closeSlips, setUpSlips } from './ui/slips';

/** What the Windows app offers this page. See electron/preload.cjs. */
interface DesktopBridge {
  /** Tells the window whether the mouse is over paper, or over empty space that should be clicked through. */
  overPaper(over: boolean): void;
  hide(): void;
  onShow(run: () => void): void;
}
declare global {
  interface Window {
    snapshotDesktop?: DesktopBridge;
  }
}

const PREVIEW = import.meta.env.MODE === 'preview';
const desktop = window.snapshotDesktop;
if (desktop) document.documentElement.classList.add('desktop');

const params = new URLSearchParams(location.search);
const demo = PREVIEW || params.has('demo');
const store = demo ? null : new Store();

let ahead = 0;
function demoSource(): Source {
  let feed = demoFeed(new Date());
  return {
    connected: true,
    get current() {
      return { ...feed, list: feed.list.map((t) => ({ ...t })) };
    },
    add: (items) => {
      const now = Date.now();
      feed.list.push(...items.map((item, i) => ({ ...item, id: `${now + i}`, added: now + i, doneAt: 0 })));
    },
    check: (id, done) => {
      const todo = feed.list.find((t) => t.id === id);
      if (todo) todo.doneAt = done ? +app.clock() : 0;
    },
    refresh: async (now) => {
      feed = { ...demoFeed(now), list: feed.list };
    },
  };
}

const app = new App(store ?? demoSource());
setUpSlips(app, store);
document.getElementById('tab-again')!.onclick = () => void app.print();

if (demo) {
  app.clock = () => App.daysAhead(ahead)();
  const jump = (label: string, days: number) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.dataset.solid = '';
    b.onclick = () => {
      ahead += days;
      void app.print();
    };
    return b;
  };
  document.getElementById('tabs')!.append(jump('Next day', 1), jump('Next week', 7));
  document.getElementById('tab-settings')!.hidden = true;
}

/** Clears the screen before hiding, so an old receipt never flashes up next time. */
function putAway() {
  if (!desktop) return;
  document.getElementById('scroll')!.classList.remove('on');
  document.getElementById('tabs')!.classList.remove('on');
  requestAnimationFrame(() => requestAnimationFrame(() => desktop.hide()));
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !closeSlips()) putAway();
});

if (desktop) {
  const close = document.getElementById('tab-close')!;
  close.hidden = false;
  close.onclick = putAway;
  let over: boolean | null = null;
  addEventListener('mousemove', (e) => {
    const now = !!document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-solid]');
    if (now !== over) desktop.overPaper((over = now));
  });
  desktop.onShow(() => void app.print());
} else if (import.meta.env.PROD && !PREVIEW && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js').catch(() => {});
}

void app.print();

import { BACKGROUNDS, drawBackground } from './art/backgrounds';
import { printerSVG } from './art/printer';
import { dayKey, midnight, weekNumber } from './data/dates';
import { sectionsFor } from './data/day';
import { pickIndex } from './data/rotate';
import type { Feed } from './data/types';
import { LANDED, Paper3D, TEAR_OFF, during, easeInOut, easeOut, PRINT_START } from './receipt/paper3d';
import { crossOut, layer, makeReceipt, type Placed, type Receipt } from './receipt/receipt';
import type { Ctx } from './art/pen';

/** Where the app gets its data. The real one is Store; the demo has its own. */
export interface Source {
  readonly connected: boolean;
  readonly current: Feed;
  add(text: string, star: boolean): void;
  check(id: string, done: boolean): void;
  refresh(now: Date): Promise<void>;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The printer's slot sits this far above the bottom of the printer (168px wide, slot at 47 of 170). */
const SLOT_IN_PRINTER = (168 / 200) * (170 - 47);

export class App {
  /** Set by main.ts. Opens the connect slip. */
  onConnect = () => {};
  /** Lets the demo jump ahead. */
  clock = () => new Date();

  private day = this.clock();
  private receipt: Receipt | null = null;
  private shown = '';
  private pen: Ctx | null = null;
  private paper3d: Paper3D | null = null;
  private run = 0;
  private desktop = document.documentElement.classList.contains('desktop');

  constructor(private source: Source) {
    $('printer').innerHTML = printerSVG();
    try {
      this.paper3d = new Paper3D($<HTMLCanvasElement>('gl'));
    } catch {
      this.paper3d = null; // no 3D on this device: the receipt simply appears
    }
    $('gl').addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.land();
    });
    let width = 0;
    new ResizeObserver(() => {
      if (innerWidth === width) return;
      width = innerWidth;
      this.paintBackground();
    }).observe(document.body);
    $('scroll').addEventListener('scroll', () => this.shine());
    addEventListener('pointermove', (e) => this.shine(e.clientX / innerWidth));

    setInterval(() => this.tick(), 10_000);
    setInterval(() => document.visibilityState === 'visible' && void this.refresh(), 5 * 60_000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (!this.tick()) void this.refresh();
    });
    addEventListener('online', () => void this.refresh());
  }

  /** At midnight, prints the new day. Returns true if it did. */
  private tick(): boolean {
    if (document.visibilityState !== 'visible' || dayKey(this.clock()) === dayKey(this.day)) return false;
    void this.print();
    return true;
  }

  /** Prints today's receipt with the full animation. */
  async print() {
    const run = ++this.run;
    this.day = this.clock();
    this.paintBackground();
    $('scroll').classList.remove('on');
    $('tabs').classList.remove('on');

    // Whatever goes wrong below, the receipt is on screen a few seconds from now.
    const rescue = setTimeout(() => run === this.run && this.land(), 7000);
    try {
      const fresh = this.source.refresh(this.day).catch(() => {});
      const animate = this.paper3d && !calm();
      if (animate) await this.printerIn();
      await Promise.race([fresh, wait(1800)]);
      if (run !== this.run) return;
      this.build();
      $('scroll').scrollTop = 0;
      if (animate) await this.fly(run);
      void fresh.then(() => run === this.run && this.update());
    } catch (e) {
      console.error('The printing animation failed', e);
      if (run === this.run && !this.receipt) this.build();
    } finally {
      clearTimeout(rescue);
      if (run === this.run) this.land();
    }
  }

  private printerIn(): Promise<unknown> {
    const printer = $('printer');
    printer.style.visibility = 'visible';
    printer.style.transform = '';
    printer.classList.add('busy');
    return printer.animate([{ transform: 'translateY(320px)' }, { transform: 'none' }], {
      duration: 350,
      easing: 'cubic-bezier(.2,.9,.3,1)',
    }).finished;
  }

  private fly(run: number): Promise<void> {
    const receipt = this.receipt!;
    const paper3d = this.paper3d!;
    const printer = $('printer');
    const sheet = $('sheet');

    // Items already crossed out should be crossed out in the air too.
    const [flying, c] = layer(receipt.height);
    c.drawImage(receipt.paper, 0, 0, flying.width / 3, flying.height / 3);
    this.crossOutDone(c);

    paper3d.load(flying, receipt.height, {
      width: innerWidth,
      height: innerHeight,
      paperWidth: sheet.offsetWidth,
      top: sheet.offsetTop,
      slot: innerHeight - printer.offsetTop - printer.offsetHeight + SLOT_IN_PRINTER,
    });
    $('gl').style.visibility = 'visible';

    return new Promise((done, fail) => {
      let started = 0;
      const frame = (now: number) => {
        if (run !== this.run) return done();
        started ||= now;
        const t = PRINT_START - 0.05 + (now - started) / 1000;
        try {
          const shake = t > PRINT_START && t < TEAR_OFF ? Math.sin(t * 90) * 2.2 : 0;
          printer.style.transform = `translate(${shake}px, ${340 * easeInOut(during(t, TEAR_OFF, 0.5))}px)`;
          paper3d.draw(t);
        } catch (e) {
          return fail(e as Error);
        }
        if (t >= LANDED) done();
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  }

  /** Shows the still, sharp, tappable receipt and clears the stage. */
  private land() {
    if (!this.receipt) this.build();
    $('scroll').classList.add('on');
    $('tabs').classList.add('on');
    $('gl').style.visibility = 'hidden';
    $('printer').style.visibility = 'hidden';
    $('printer').classList.remove('busy');
  }

  private sections() {
    return sectionsFor(this.source.current, this.day, this.source.connected);
  }

  /** Draws the receipt and lays invisible buttons and links over the parts you can tap. */
  private build() {
    const sections = this.sections();
    const receipt = makeReceipt(this.day, sections);
    this.receipt = receipt;
    this.shown = this.fingerprint();

    const [marks, pen] = layer(receipt.height);
    this.pen = pen;
    this.crossOutDone(pen);
    const shine = document.createElement('div');
    shine.className = 'shine';
    $('layers').replaceChildren(receipt.paper, shine, receipt.ink, marks);
    $('summary').textContent = receipt.summary;
    this.shine(0.42);

    $('hits').replaceChildren(
      ...receipt.placed.flatMap((item) => {
        const el = this.hit(item);
        if (!el) return [];
        el.style.top = `${(item.y / receipt.height) * 100}%`;
        el.style.height = `${(item.height / receipt.height) * 100}%`;
        return [el];
      }),
    );
  }

  private hit(item: Placed): HTMLElement | null {
    const { row } = item;
    if (row.href) {
      const a = document.createElement('a');
      a.href = row.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.ariaLabel = row.text;
      return a;
    }
    if (!row.todo && !row.connect) return null;
    const button = document.createElement('button');
    button.ariaLabel = row.text;
    if (row.todo) {
      const { todo } = row;
      button.ariaPressed = String(!!todo.doneAt);
      button.onclick = () => {
        todo.doneAt = todo.doneAt ? 0 : Date.now();
        button.ariaPressed = String(!!todo.doneAt);
        this.source.check(todo.id, !!todo.doneAt);
        this.shown = this.fingerprint();
        this.penMark(item);
      };
    } else button.onclick = () => this.onConnect();
    return button;
  }

  private crossOutDone(c: Ctx, except?: Placed) {
    for (const item of this.receipt!.placed) if (item.row.todo?.doneAt && item !== except) crossOut(c, item);
  }

  /** Draws the pen line across an item, or lifts it off again. */
  private penMark(item: Placed) {
    const [pen, receipt] = [this.pen!, this.receipt!];
    const started = performance.now();
    const length = calm() ? 1 : 320;
    const frame = (now: number) => {
      if (this.receipt !== receipt) return;
      const t = Math.min(1, (now - started) / length);
      pen.clearRect(0, 0, 400, receipt.height);
      this.crossOutDone(pen, item);
      if (item.row.todo?.doneAt) crossOut(pen, item, easeOut(Math.max(0, t)));
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  private fingerprint() {
    return dayKey(this.day) + JSON.stringify(this.sections());
  }

  /** Gets the latest data and reprints quietly if anything changed. */
  async refresh() {
    try {
      await this.source.refresh(this.clock());
    } catch {
      return; // offline: keep showing what we have
    }
    this.update();
  }

  update() {
    if (this.receipt && this.fingerprint() !== this.shown) this.build();
  }

  add(text: string, star: boolean) {
    this.source.add(text, star);
    this.update();
    const item = this.receipt?.placed.filter((p) => p.row.todo).find((p) => p.row.text === text);
    if (!item) return;
    const scale = $('sheet').offsetWidth / 400;
    $('scroll').scrollTo({ top: item.y * scale - innerHeight * 0.4, behavior: calm() ? 'auto' : 'smooth' });
  }

  private paintBackground() {
    if (this.desktop) return;
    const bg = this.background;
    drawBackground($<HTMLCanvasElement>('ground'), bg, innerWidth, innerHeight);
    document.body.style.background = bg.base;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', bg.base);
  }

  /** A new background every Monday. */
  get background() {
    return BACKGROUNDS[pickIndex(BACKGROUNDS.length, weekNumber(this.day), 6)];
  }

  /** Slides the metallic shine as you scroll or move the mouse. */
  private shine(x?: number) {
    const s = $('scroll');
    const at = x ?? 0.25 + (0.6 * s.scrollTop) / Math.max(1, s.scrollHeight - s.clientHeight);
    const el = document.querySelector<HTMLElement>('.shine');
    if (el) el.style.backgroundPosition = `${100 - at * 100}% 0`;
  }

  /** Used by the demo. */
  static daysAhead = (n: number) => () => midnight(new Date(), n);
}

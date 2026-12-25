import type { NewItem } from '../data/types';

const MAX_LENGTH = 200;

/** Splits pasted text into items, dropping bullets, numbers and checkboxes from the front of each line. */
export function splitList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^\s*(?:[-*\u2022\u25cf\u25e6\u2013]\s+|\d{1,3}[.)]\s+)?(?:\[[ xX]?\]\s*)?/, '')
        .trim()
        .slice(0, MAX_LENGTH),
    )
    .filter(Boolean);
}

/** The lines on the add slip. There is always one empty line at the bottom ready to type on. */
export class AddList {
  private rows = document.getElementById('add-rows')!;
  private button = document.getElementById('add-print') as HTMLButtonElement;

  constructor(private onPrint: (items: NewItem[]) => void) {
    document.getElementById('add')!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.print();
    });
    this.tidy();
  }

  focus() {
    this.input(this.rows.lastElementChild!).focus({ preventScroll: true });
  }

  private input = (row: Element) => row.querySelector<HTMLInputElement>('input')!;

  private get items(): NewItem[] {
    return Array.from(this.rows.children)
      .map((row) => ({
        text: this.input(row).value.trim(),
        star: row.querySelector('.star')!.ariaPressed === 'true',
      }))
      .filter((item) => item.text);
  }

  private print() {
    const { items } = this;
    if (!items.length) return this.focus();
    this.rows.replaceChildren();
    this.tidy();
    this.onPrint(items);
  }

  /** Keeps one empty line at the bottom and the count on the button up to date. */
  private tidy() {
    const last = this.rows.lastElementChild;
    if (!last || this.input(last).value.trim()) this.rows.append(this.row());
    for (const row of this.rows.children)
      row.querySelector<HTMLElement>('.remove')!.style.visibility =
        row === this.rows.lastElementChild ? 'hidden' : '';
    const count = this.items.length;
    this.button.textContent = count > 1 ? `Print ${count} items` : 'Print';
  }

  private row(text = ''): HTMLLIElement {
    const row = document.createElement('li');

    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'star';
    star.ariaLabel = 'Priority';
    star.ariaPressed = 'false';
    star.onclick = () => (star.ariaPressed = String(star.ariaPressed !== 'true'));

    const input = document.createElement('input');
    input.type = 'text';
    input.value = text;
    input.maxLength = MAX_LENGTH;
    input.placeholder = 'What needs doing?';
    input.ariaLabel = 'To do';
    input.enterKeyHint = 'next';
    input.oninput = () => this.tidy();
    input.onkeydown = (e) => this.key(e, row);
    input.onpaste = (e) => {
      const lines = splitList(e.clipboardData?.getData('text/plain') ?? '');
      if (lines.length < 2) return; // a single line pastes as usual
      e.preventDefault();
      if (input.value.trim()) row.after(...lines.map((line) => this.row(line)));
      else {
        input.value = lines[0];
        row.after(...lines.slice(1).map((line) => this.row(line)));
      }
      this.tidy();
      this.focus();
      this.rows.scrollTop = this.rows.scrollHeight;
    };

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.ariaLabel = 'Remove this line';
    remove.textContent = '\u00d7';
    remove.onclick = () => {
      row.remove();
      this.tidy();
      this.focus();
    };

    row.append(star, input, remove);
    return row;
  }

  private key(e: KeyboardEvent, row: HTMLLIElement) {
    if (e.isComposing) return;
    const input = this.input(row);
    if (e.key === 'Enter') {
      e.preventDefault();
      // Ctrl+Enter prints from anywhere, and so does Enter on the empty last line.
      if (e.ctrlKey || e.metaKey || !input.value.trim()) return this.print();
      const next = row.nextElementSibling;
      if (next) this.input(next).focus();
      if (next === this.rows.lastElementChild) this.rows.scrollTop = this.rows.scrollHeight;
    }
    if (e.key === 'Backspace' && !input.value && row.previousElementSibling) {
      e.preventDefault();
      const before = this.input(row.previousElementSibling);
      if (row !== this.rows.lastElementChild) row.remove();
      this.tidy();
      before.focus();
    }
  }
}

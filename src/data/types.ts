/** A calendar event as the Google script sends it. */
export interface CalendarEvent {
  title: string;
  /** Milliseconds since 1970. */
  start: number;
  end: number;
  allDay: boolean;
  /** For all-day events: first day, and the day after the last one (2026-12-22). */
  startDay?: string;
  endDay?: string;
}

export interface Todo {
  id: string;
  text: string;
  star: boolean;
  added: number;
  /** When it was crossed out, or 0. */
  doneAt: number;
}

/** What you type on the add slip. */
export interface NewItem {
  text: string;
  star: boolean;
}

export interface Idea {
  text: string;
  link: string;
}

/** Everything the Google script knows that the receipt needs. */
export interface Feed {
  events: CalendarEvent[];
  list: Todo[];
  ideas: Idea[];
  sheetUrl: string;
}

export interface Connection {
  url: string;
  key: string;
}

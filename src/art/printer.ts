import image from './printer.webp';

/** A picture of a printer, and where the paper comes out of it. */
export interface Printer {
  src: string;
  /** Size on screen in CSS pixels. */
  width: number;
  /** Width divided by height. */
  aspect: number;
  /** How far down the picture the slot is, from 0 at the top to 1 at the bottom. */
  slotY: number;
  /** Width of the paper in the slot, as a share of the picture's width. */
  slotWidth: number;
}

/** The wine and dusty pink countertop printer (#350616 and #e2c2c6). */
export const PRINTER: Printer = { src: image, width: 236, aspect: 1.3225, slotY: 0.0563, slotWidth: 0.4706 };

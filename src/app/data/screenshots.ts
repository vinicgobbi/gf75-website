import data from '../../generated/screenshots.json';
import { Localized } from './language';

export interface ImageFile {
  file: string;
  width: number;
}

export interface ScreenshotImages {
  /** Dimensões do original, em pixels. */
  width: number;
  height: number;
  avif: ImageFile[];
  webp: ImageFile[];
}

export interface Screenshot {
  caption: Localized;
  alt: Localized;
  images: Localized<ScreenshotImages>;
}

/** Os prints do metainfo, na mesma ordem. O primeiro é o principal. */
export const SCREENSHOTS: readonly Screenshot[] = data;

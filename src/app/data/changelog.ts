import data from '../../generated/changelog.json';
import { Localized } from './language';

export interface ChangelogEntry {
  version: string;
  /** Data de publicação, no formato AAAA-MM-DD. */
  date: string;
  url: string;
  /** Vazio nas versões anteriores à 0.7.0, que não têm destaques no metainfo. */
  highlights: Localized[];
}

/** As versões do GF75, da mais nova para a mais antiga. */
export const CHANGELOG: readonly ChangelogEntry[] = data;

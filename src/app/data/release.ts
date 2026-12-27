import data from '../../generated/release.json';

/** Um pacote da release, com o tamanho em bytes. */
export interface Package {
  name: string;
  size: number;
  url: string;
}

export interface Release {
  version: string;
  /** Data de publicação, no formato AAAA-MM-DD. */
  date: string;
  url: string;
  packages: { deb: Package; rpm: Package };
}

/** A última release estável do GF75 no momento do build (ver scripts/fetch-release.mjs). */
export const RELEASE: Release = data;

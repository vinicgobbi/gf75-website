import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RELEASE } from '../../data/release';

/** Página do GF75 no Flathub. O botão aparece quando houver um link aqui. */
const FLATHUB_URL: string | null = null;

@Component({
  imports: [DecimalPipe],
  selector: 'app-download-buttons',
  styleUrl: './download-buttons.scss',
  templateUrl: './download-buttons.html',
})
export class DownloadButtons {
  readonly flathubUrl = input(FLATHUB_URL);

  protected readonly release = RELEASE;
  protected readonly bytesPerMegabyte = 1_000_000;
}

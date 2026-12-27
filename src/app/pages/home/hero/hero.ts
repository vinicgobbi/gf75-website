import { Component } from '@angular/core';
import { SCREENSHOTS } from '../../../data/screenshots';
import { DownloadButtons } from '../../../shared/download-buttons/download-buttons';
import { ScreenshotImage } from '../../../shared/screenshot-image/screenshot-image';

@Component({
  imports: [DownloadButtons, ScreenshotImage],
  selector: 'app-hero',
  styleUrl: './hero.scss',
  templateUrl: './hero.html',
})
export class Hero {
  protected readonly screenshot = SCREENSHOTS[0];
}

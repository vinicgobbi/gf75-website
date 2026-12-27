import { Component, inject } from '@angular/core';
import { LANGUAGE } from '../../../data/language';
import { SCREENSHOTS } from '../../../data/screenshots';
import { ScreenshotImage } from '../../../shared/screenshot-image/screenshot-image';

@Component({
  imports: [ScreenshotImage],
  selector: 'app-gallery',
  styleUrl: './gallery.scss',
  templateUrl: './gallery.html',
})
export class Gallery {
  protected readonly language = inject(LANGUAGE);
  protected readonly screenshots = SCREENSHOTS;
}

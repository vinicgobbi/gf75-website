import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CHANGELOG } from '../../data/changelog';
import { LANGUAGE } from '../../data/language';

@Component({
  imports: [DatePipe],
  selector: 'app-changelog',
  styleUrl: './changelog.scss',
  templateUrl: './changelog.html',
})
export class Changelog {
  protected readonly language = inject(LANGUAGE);
  protected readonly entries = CHANGELOG;
}

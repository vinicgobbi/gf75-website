import { Component } from '@angular/core';
import { Features } from './features/features';
import { Gallery } from './gallery/gallery';
import { Hero } from './hero/hero';

@Component({
  imports: [Features, Gallery, Hero],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {}

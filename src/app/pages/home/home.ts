import { Component } from '@angular/core';
import { Features } from './features/features';
import { Gallery } from './gallery/gallery';
import { Hero } from './hero/hero';
import { Limitations } from './limitations/limitations';
import { Safety } from './safety/safety';

@Component({
  imports: [Features, Gallery, Hero, Limitations, Safety],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {}

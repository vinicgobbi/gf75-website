import { Component } from '@angular/core';
import { Faq } from './faq/faq';
import { Features } from './features/features';
import { Gallery } from './gallery/gallery';
import { Hero } from './hero/hero';
import { Install } from './install/install';
import { Limitations } from './limitations/limitations';
import { Safety } from './safety/safety';

@Component({
  imports: [Faq, Features, Gallery, Hero, Install, Limitations, Safety],
  selector: 'app-home',
  templateUrl: './home.html',
})
export class Home {}

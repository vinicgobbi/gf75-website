import { Component } from '@angular/core';
import { RELEASE } from '../../data/release';

@Component({
  selector: 'app-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly release = RELEASE;
}

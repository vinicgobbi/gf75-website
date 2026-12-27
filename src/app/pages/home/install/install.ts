import { Component } from '@angular/core';
import { RELEASE } from '../../../data/release';
import { CommandBlock } from '../../../shared/command-block/command-block';

const { version, packages } = RELEASE;

@Component({
  imports: [CommandBlock],
  selector: 'app-install',
  styleUrl: './install.scss',
  templateUrl: './install.html',
})
export class Install {
  protected readonly packages = packages;
  protected readonly aptCommand = `sudo apt install ./${packages.deb.name}`;
  protected readonly dnfCommand = `sudo dnf install ./${packages.rpm.name}`;

  /** A regra vem da tag da release, a mesma versão que o pacote instala. */
  protected readonly udevCommands = [
    `curl -fLO https://raw.githubusercontent.com/vinicgobbi/gf75/v${version}/data/udev/70-gf75.rules`,
    'sudo install -m 644 70-gf75.rules /etc/udev/rules.d/',
    'sudo udevadm control --reload',
  ].join('\n');
}

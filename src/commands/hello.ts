/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Simple hello command to test oclif
 */

import { Command, Flags } from '@oclif/core';
import { Colors } from '../utils/colors';

export default class Hello extends Command {
  static description = 'Say hello to Modesy';

  static examples = [
    '$ modesy hello',
    '$ modesy hello --name "Kudah"',
  ];

  static flags = {
    version: Flags.version({ char: 'v' }),
    help: Flags.help({ char: 'h' }),
    name: Flags.string({
      char: 'n',
      description: 'Name to greet',
      default: 'World',
    }),
  };

  async run(): Promise<void> {
    const { flags } = await this.parse(Hello);

    this.log(Colors.rainbow('Welcome to Modesy!'));
    this.log(Colors.highlight(`Hello, ${flags.name}!`));
    this.log(Colors.success('Multi-Language Code Generator'));
    this.log(Colors.muted('Written by Kudah Ndhlovu'));
  }
}

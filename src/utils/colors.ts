/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Color utilities for enhanced console output
 */

export class Colors {
  static readonly RESET = '\x1b[0m';
  static readonly BRIGHT = '\x1b[1m';
  static readonly DIM = '\x1b[2m';
  static readonly RED = '\x1b[31m';
  static readonly GREEN = '\x1b[32m';
  static readonly YELLOW = '\x1b[33m';
  static readonly BLUE = '\x1b[34m';
  static readonly MAGENTA = '\x1b[35m';
  static readonly CYAN = '\x1b[36m';
  static readonly WHITE = '\x1b[37m';
  static readonly GRAY = '\x1b[90m';

  // Background colors
  static readonly BG_RED = '\x1b[41m';
  static readonly BG_GREEN = '\x1b[42m';
  static readonly BG_YELLOW = '\x1b[43m';
  static readonly BG_BLUE = '\x1b[44m';
  static readonly BG_MAGENTA = '\x1b[45m';
  static readonly BG_CYAN = '\x1b[46m';

  // Utility methods
  static colorize(text: string, color: string): string {
    return `${color}${text}${this.RESET}`;
  }

  static success(text: string): string {
    return this.colorize(` ${text}`, this.GREEN);
  }

  static error(text: string): string {
    return this.colorize(` ${text}`, this.RED);
  }

  static warning(text: string): string {
    return this.colorize(`  ${text}`, this.YELLOW);
  }

  static info(text: string): string {
    return this.colorize(`  ${text}`, this.BLUE);
  }

  static highlight(text: string): string {
    return this.colorize(text, this.CYAN);
  }

  static muted(text: string): string {
    return this.colorize(text, this.GRAY);
  }

  static bold(text: string): string {
    return this.colorize(text, this.BRIGHT);
  }

  static dim(text: string): string {
    return this.colorize(text, this.DIM);
  }

  // Language-specific colors
  static languageColor(language: string): string {
    const colors: { [key: string]: string } = {
      dart: this.CYAN,
      typescript: this.BLUE,
      javascript: this.YELLOW,
      kotlin: this.MAGENTA,
      swift: this.RED,
      java: this.RED,
      csharp: this.BLUE,
      rust: this.YELLOW,
      go: this.CYAN,
      php: this.MAGENTA,
      ruby: this.RED,
      python: this.YELLOW,
    };
    return colors[language.toLowerCase()] || this.WHITE;
  }

  static languageName(language: string): string {
    return this.colorize(language, this.languageColor(language));
  }

  // Progress bar colors
  static progressBar(percentage: number): string {
    if (percentage < 30) return this.RED;
    if (percentage < 70) return this.YELLOW;
    return this.GREEN;
  }

  // Status colors
  static statusColor(status: 'success' | 'error' | 'warning' | 'info'): string {
    switch (status) {
      case 'success': return this.GREEN;
      case 'error': return this.RED;
      case 'warning': return this.YELLOW;
      case 'info': return this.BLUE;
      default: return this.WHITE;
    }
  }

  // File type colors
  static fileTypeColor(extension: string): string {
    const colors: { [key: string]: string } = {
      '.ts': this.BLUE,
      '.js': this.YELLOW,
      '.dart': this.CYAN,
      '.kt': this.MAGENTA,
      '.swift': this.RED,
      '.java': this.RED,
      '.cs': this.BLUE,
      '.rs': this.YELLOW,
      '.go': this.CYAN,
      '.php': this.MAGENTA,
      '.rb': this.RED,
      '.py': this.YELLOW,
      '.json': this.GREEN,
      '.md': this.WHITE,
      '.sql': this.CYAN,
    };
    return colors[extension.toLowerCase()] || this.WHITE;
  }

  // Rainbow effect for special messages
  static rainbow(text: string): string {
    const colors = [this.RED, this.YELLOW, this.GREEN, this.CYAN, this.BLUE, this.MAGENTA];
    return text.split('').map((char, index) => 
      this.colorize(char, colors[index % colors.length] || this.WHITE)
    ).join('');
  }

  // Gradient effect
  static gradient(text: string, startColor: string, endColor: string): string {
    // Simple gradient implementation
    const steps = text.length;
    const result = text.split('').map((char, index) => {
      const ratio = index / (steps - 1);
      // This is a simplified gradient - in practice you'd interpolate between colors
      const color = ratio < 0.5 ? startColor : endColor;
      return this.colorize(char, color);
    }).join('');
    return result;
  }
}

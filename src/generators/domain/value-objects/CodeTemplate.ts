/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Value object representing a code template
 */

export class CodeTemplate {
  constructor(
    public readonly name: string,
    public readonly content: string,
    public readonly language: string,
    public readonly fileType: string,
    public readonly variables: string[] = []
  ) {}

  render(variables: Record<string, any>): string {
    let rendered = this.content;
    
    for (const [key, value] of Object.entries(variables)) {
      const placeholder = `{{${key}}}`;
      rendered = rendered.replace(new RegExp(placeholder, 'g'), String(value));
    }

    return rendered;
  }

  hasVariable(variableName: string): boolean {
    return this.variables.includes(variableName);
  }

  getMissingVariables(provided: Record<string, any>): string[] {
    return this.variables.filter(variable => !(variable in provided));
  }
}

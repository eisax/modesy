/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * Value object representing code generation options
 */

export class GenerationOptions {
  constructor(
    public readonly includeModels: boolean = true,
    public readonly includeControllers: boolean = true,
    public readonly includeRepositories: boolean = true,
    public readonly includeViews: boolean = false,
    public readonly includeProtos: boolean = true,
    public readonly includeSeedData: boolean = false,
    public readonly enableValidation: boolean = false,
    public readonly enablePermissions: boolean = false,
    public readonly enableUIHints: boolean = false,
    public readonly enableLocalization: boolean = false,
    public readonly enableRelations: boolean = false
  ) {}

  static default(): GenerationOptions {
    return new GenerationOptions();
  }

  static advanced(): GenerationOptions {
    return new GenerationOptions(
      true, true, true, true, true, true,
      true, true, true, true, true
    );
  }

  getEnabledFeatures(): string[] {
    const features: string[] = [];
    if (this.includeModels) features.push('models');
    if (this.includeControllers) features.push('controllers');
    if (this.includeRepositories) features.push('repositories');
    if (this.includeViews) features.push('views');
    if (this.includeProtos) features.push('protos');
    if (this.includeSeedData) features.push('seed_data');
    return features;
  }

  hasAdvancedFeatures(): boolean {
    return this.enableValidation || this.enablePermissions || 
           this.enableUIHints || this.enableLocalization || this.enableRelations;
  }
}

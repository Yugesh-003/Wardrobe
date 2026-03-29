import * as fc from 'fast-check';

/**
 * Default configuration for property-based tests
 * Ensures minimum 100 iterations per property test as per design requirements
 */
export const propertyTestConfig: fc.Parameters<unknown> = {
  numRuns: 100,
  verbose: true,
};

/**
 * Helper function to run property tests with default configuration
 */
export function testProperty<Ts>(
  property: fc.IProperty<Ts> | fc.IAsyncProperty<Ts>,
  params?: Partial<fc.Parameters<Ts>>
): void | Promise<void> {
  return fc.assert(property, { ...propertyTestConfig, ...params } as fc.Parameters<Ts>);
}

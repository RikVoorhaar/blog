/**
 * Design exploration switch (issue #27): `PUBLIC_DESIGN=a|b|c bun run dev`.
 * Once a direction is picked, the other two variants and this switch go away.
 */
export type DesignVariant = 'a' | 'b' | 'c';

const requested = import.meta.env.PUBLIC_DESIGN;
export const variant: DesignVariant =
	requested === 'a' || requested === 'b' || requested === 'c' ? requested : 'b';

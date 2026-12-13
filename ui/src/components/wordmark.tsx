'use client';

import * as React from 'react';
import { cn } from '../lib/cn';

/**
 * HeuresysWordmark — canonical brand wordmark.
 *
 * Spec (Heuresys Brand Identity, L25 + L27; file ufficiale `src/assets/brand/legacy/heuresys-wordmark.svg`):
 * - Lowercase "heuresys" (8 lettere)
 * - "y" highlighted in purple, same weight as the body (700) in every variant
 * - Body color depends on variant:
 *   • default: Inter 700, body in `var(--ink)` (μ-architect header)
 *   • brand:   Exo 2 700, body in `var(--brand-blue)` (login-aurora hero, marketing surfaces)
 *   • relative (L28): Inter 700, body in `var(--logo-body, var(--ink))` (themed surfaces)
 *
 * The "y" letter is wrapped in <span class="wm-y"> so consumers can tweak
 * via CSS if needed. Default styling is provided.
 */

export type WordmarkVariant = 'default' | 'brand' | 'relative';
export type WordmarkSize = 'sm' | 'md' | 'lg' | 'xl' | 'hero';

export interface HeuresysWordmarkProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: WordmarkVariant;
  size?: WordmarkSize | number;
  /**
   * Optional render-as. Defaults to "span". Use "h1" for hero contexts (login).
   */
  as?: 'span' | 'div' | 'h1' | 'h2' | 'p';
  /**
   * Optional aria-label override. Default: "heuresys".
   */
  'aria-label'?: string;
}

const SIZE_MAP: Record<WordmarkSize, number> = {
  sm: 16,
  md: 20,
  lg: 28,
  xl: 40,
  hero: 60,
};

const LETTER_SPACING_MAP: Record<WordmarkSize, string> = {
  sm: '-0.4px',
  md: '-0.6px',
  lg: '-0.9px',
  xl: '-1.6px',
  hero: '-2.5px',
};

function resolveSize(size: WordmarkSize | number): { fontSize: number; letterSpacing: string } {
  if (typeof size === 'number') {
    // Approximate proportional letter-spacing for arbitrary px sizes
    const spacing = -Math.max(0.4, size * 0.04);
    return { fontSize: size, letterSpacing: `${spacing.toFixed(1)}px` };
  }
  return { fontSize: SIZE_MAP[size], letterSpacing: LETTER_SPACING_MAP[size] };
}

/**
 * Brand wordmark color canon (rule "il logo è sempre quello"):
 *   - body "heures" + "s" → hsl(221 83% 53%)  (canonical blue)
 *   - accent "y"           → #a855f7           (canonical purple)
 *   - font family           → Exo 2 700, letter-spacing -0.5px
 * These values are HARDCODED inside the variants below — they must NOT depend
 * on `--accent`, `--brand-blue`, or any CSS custom property, so the logo
 * renders identically on every theme, palette, and surface.
 */
/**
 * Il blu del marchio, dal token — non un valore fisso.
 *
 * Era `hsl(221 83% 53%)` scritto qui, uguale nei due temi: su fondo scuro dava
 * 3,67:1, sotto la soglia AA. `--logo-body` esiste apposta nel tema di marca e
 * ha un gradino piu' chiaro in scuro; il valore letterale resta come ripiego
 * per chi usa il componente senza quel tema.
 */
const BRAND_BLUE = 'var(--logo-body, hsl(221 83% 53%))';
// eslint-disable-next-line no-restricted-syntax -- intentional brand hex (canonical wordmark accent "y", must NOT depend on theme/palette vars)
const BRAND_PURPLE = '#a855f7';

const VARIANT_STYLES: Record<WordmarkVariant, React.CSSProperties> = {
  default: {
    fontFamily: '"Exo 2", Inter, ui-sans-serif, system-ui, sans-serif',
    color: BRAND_BLUE,
  },
  brand: {
    fontFamily: '"Exo 2", Inter, ui-sans-serif, system-ui, sans-serif',
    color: BRAND_BLUE,
  },
  relative: {
    fontFamily: '"Exo 2", Inter, ui-sans-serif, system-ui, sans-serif',
    color: BRAND_BLUE,
  },
};

export function HeuresysWordmark({
  variant = 'default',
  size = 'md',
  as = 'span',
  className,
  style,
  'aria-label': ariaLabel = 'heuresys',
  ...rest
}: HeuresysWordmarkProps) {
  const { fontSize, letterSpacing } = resolveSize(size);
  const variantStyle = VARIANT_STYLES[variant];

  // La «y» ha lo stesso peso del corpo (700) in ogni variante, come nel file ufficiale del kit di
  // marca (`heuresys-wordmark.svg`, L25: «same weight as body, color is the only differentiator»).
  // Fino alla 1.7.2 default e relative la disegnavano a 500: rilievo di Enzo del 2026-12-13.
  const yWeight = 700;

  /**
   * `role="img"` su tutto tranne che su un'intestazione.
   *
   * Su un `<h1>` sostituirebbe il ruolo `heading`, e axe lo segnala come ruolo
   * non appropriato per quell'elemento (`aria-allowed-role`). Non serve: le
   * lettere interne sono gia' `aria-hidden`, quindi il nome accessibile arriva
   * comunque da `aria-label`, e l'intestazione resta un'intestazione — che e'
   * il motivo per cui si sceglie `as="h1"`.
   */
  const isHeading = as === 'h1' || as === 'h2';

  const props: React.HTMLAttributes<HTMLElement> & { 'aria-label': string; role?: string } = {
    ...(isHeading ? {} : { role: 'img' }),
    'aria-label': ariaLabel,
    className: cn('inline-flex items-baseline leading-none', className),
    style: {
      fontWeight: 700,
      textTransform: 'lowercase',
      fontSize,
      letterSpacing,
      ...variantStyle,
      ...style,
    },
    ...rest,
  };

  const inner = (
    <>
      <span aria-hidden="true">heures</span>
      <span
        aria-hidden="true"
        className="wm-y"
        style={{ color: BRAND_PURPLE, fontWeight: yWeight }}
      >
        y
      </span>
      <span aria-hidden="true">s</span>
    </>
  );

  switch (as) {
    case 'h1':
      return <h1 {...props}>{inner}</h1>;
    case 'h2':
      return <h2 {...props}>{inner}</h2>;
    case 'div':
      return <div {...props}>{inner}</div>;
    case 'p':
      return <p {...props}>{inner}</p>;
    case 'span':
    default:
      return <span {...props}>{inner}</span>;
  }
}

export default HeuresysWordmark;

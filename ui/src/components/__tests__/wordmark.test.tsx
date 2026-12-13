import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HeuresysWordmark } from '../wordmark';

/*
 * Brand-canon color assertions.
 *
 * The wordmark is the ONE component that intentionally HARDCODES its colors —
 * "il logo è sempre quello": body = canonical brand blue `hsl(221 83% 53%)`,
 * accent "y" = canonical purple `#a855f7`. These are NOT theme tokens, by
 * design (see wordmark.tsx BRAND_BLUE / BRAND_PURPLE), so the logo renders
 * identically on every theme, palette and surface.
 *
 * jsdom's CSSOM normalizes every authored color form (hsl(), hex) to its
 * `rgb(...)` serialization on write — for BOTH `el.style.color` and
 * `el.getAttribute("style")`. So we assert on the canonical brand colors in
 * their jsdom-normalized rgb form (stable, deterministic) rather than the
 * literal source string. This verifies the real intent (logo body is the
 * brand blue, "y" is the brand purple, identical across variants) without
 * weakening it.
 */
/**
 * Il blu del marchio arriva dal token, con il valore letterale come ripiego.
 *
 * Prima era `hsl(221 83% 53%)` scritto nel componente, e questi test ne
 * verificavano la forma normalizzata da jsdom: `rgb(36, 99, 235)`. Dal
 * 2026-09-06 il colore e' `var(--logo-body, …)`, perche' il valore fisso era
 * identico nei due temi e su fondo scuro dava 3,67:1, sotto la soglia AA.
 *
 * jsdom non risolve le custom property (non c'e' un foglio di stile), quindi
 * `style.color` restituisce la dichiarazione cosi' com'e'. Cio' che questi
 * test proteggono resta lo stesso — «il logo e' sempre quello», cioe' le tre
 * varianti dipingono con la STESSA sorgente di colore — solo che ora quella
 * sorgente e' un token invece di una costante.
 */
const BRAND_BLUE_RGB = 'var(--logo-body, hsl(221 83% 53%))';
const BRAND_PURPLE_RGB = 'rgb(168, 85, 247)'; // #a855f7 normalized by jsdom

describe('<HeuresysWordmark />', () => {
  it('renders the canonical "heuresys" lowercase wordmark', () => {
    render(<HeuresysWordmark />);
    const el = screen.getByRole('img', { name: 'heuresys' });
    expect(el.textContent).toBe('heuresys');
  });

  it('isolates the "y" letter in a styled span', () => {
    const { container } = render(<HeuresysWordmark />);
    const y = container.querySelector('.wm-y');
    expect(y).not.toBeNull();
    expect(y?.textContent).toBe('y');
  });

  it('applies default variant (Inter in stack, canonical brand-blue body)', () => {
    const { container } = render(<HeuresysWordmark variant="default" />);
    const root = container.firstElementChild as HTMLElement;
    // Body is the hardcoded canonical brand blue (logo is theme-independent).
    expect(root.style.color).toBe(BRAND_BLUE_RGB);
    expect(root.style.fontFamily).toContain('Inter');
  });

  it('applies brand variant (Exo 2, canonical brand-blue body)', () => {
    const { container } = render(<HeuresysWordmark variant="brand" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.color).toBe(BRAND_BLUE_RGB);
    expect(root.style.fontFamily).toContain('Exo 2');
  });

  it('applies relative variant (canonical brand-blue body, theme-independent)', () => {
    const { container } = render(<HeuresysWordmark variant="relative" />);
    const root = container.firstElementChild as HTMLElement;
    // "il logo è sempre quello": relative variant renders the same brand blue.
    expect(root.style.color).toBe(BRAND_BLUE_RGB);
  });

  it('respects size keyword "hero" (60px)', () => {
    const { container } = render(<HeuresysWordmark size="hero" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.fontSize).toBe('60px');
  });

  it('accepts arbitrary numeric size', () => {
    const { container } = render(<HeuresysWordmark size={42} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.fontSize).toBe('42px');
  });

  it('renders as the requested element via "as" prop', () => {
    const { container } = render(<HeuresysWordmark as="h1" />);
    expect(container.firstElementChild?.tagName).toBe('H1');
  });

  it('forwards a custom aria-label', () => {
    render(<HeuresysWordmark aria-label="heuresys.com" />);
    expect(screen.getByRole('img', { name: 'heuresys.com' })).toBeInTheDocument();
  });

  it('the "y" renders the canonical brand accent (purple)', () => {
    const { container } = render(<HeuresysWordmark />);
    const y = container.querySelector('.wm-y') as HTMLElement;
    // Accent "y" is the hardcoded canonical brand purple (theme-independent).
    expect(y.style.color).toBe(BRAND_PURPLE_RGB);
  });

  it('the "y" has the body weight (700) in every variant, as in the official brand file', () => {
    for (const variant of ['default', 'brand', 'relative'] as const) {
      const { container, unmount } = render(<HeuresysWordmark variant={variant} />);
      const root = container.firstElementChild as HTMLElement;
      const y = container.querySelector('.wm-y') as HTMLElement;
      expect(root.style.fontWeight).toBe('700');
      expect(y.style.fontWeight).toBe('700');
      unmount();
    }
  });
});

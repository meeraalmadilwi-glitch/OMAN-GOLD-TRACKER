import { Injectable, signal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const STORAGE_KEY = 'gold_a11y';

// Text sizes (in % of the browser's own size) the visitor can choose from
export const FONT_SIZES = [100, 115, 130, 150] as const;

interface SavedPreferences {
  fontScale?: number;
  highContrast?: boolean;
  reduceMotion?: boolean;
}

// Keeps the visitor's accessibility choices (text size, high contrast, reduced motion),
// applies them to the page and remembers them in the browser.
@Injectable({
  providedIn: 'root',
})
export class AccessibilityService {
  private platformId = inject(PLATFORM_ID);

  fontScale = signal<number>(100);
  highContrast = signal<boolean>(false);
  reduceMotion = signal<boolean>(false);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const saved = this.load();
    this.fontScale.set(FONT_SIZES.includes(saved.fontScale as never) ? (saved.fontScale as number) : 100);
    // With no saved choice, follow what the visitor already asked their operating system for
    this.highContrast.set(saved.highContrast ?? this.systemPrefers('(prefers-contrast: more)'));
    this.reduceMotion.set(saved.reduceMotion ?? this.systemPrefers('(prefers-reduced-motion: reduce)'));

    effect(() => {
      const preferences: SavedPreferences = {
        fontScale: this.fontScale(),
        highContrast: this.highContrast(),
        reduceMotion: this.reduceMotion(),
      };
      this.apply(preferences);
      this.save(preferences);
    });
  }

  get canIncrease(): boolean {
    return this.fontScale() < FONT_SIZES[FONT_SIZES.length - 1];
  }

  get canDecrease(): boolean {
    return this.fontScale() > FONT_SIZES[0];
  }

  increaseFont() {
    const next = FONT_SIZES.find((size) => size > this.fontScale());
    if (next) this.fontScale.set(next);
  }

  decreaseFont() {
    const smaller = FONT_SIZES.filter((size) => size < this.fontScale());
    if (smaller.length) this.fontScale.set(smaller[smaller.length - 1]);
  }

  toggleHighContrast() {
    this.highContrast.update((on) => !on);
  }

  toggleReduceMotion() {
    this.reduceMotion.update((on) => !on);
  }

  reset() {
    this.fontScale.set(100);
    this.highContrast.set(false);
    this.reduceMotion.set(false);
  }

  private apply(preferences: SavedPreferences) {
    const root = document.documentElement;
    // Tailwind sizes are in rem, so changing the root size scales the whole page
    root.style.fontSize = `${preferences.fontScale}%`;
    root.classList.toggle('hc', !!preferences.highContrast);
    root.classList.toggle('reduce-motion', !!preferences.reduceMotion);
  }

  private systemPrefers(query: string): boolean {
    return typeof matchMedia === 'function' && matchMedia(query).matches;
  }

  private load(): SavedPreferences {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as SavedPreferences;
    } catch {
      return {};
    }
  }

  private save(preferences: SavedPreferences) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // storage can be blocked (private mode); the choices still work for this visit
    }
  }
}

import { TestBed } from '@angular/core/testing';
import { AccessibilityService } from './accessibility.service';

describe('AccessibilityService', () => {
  const root = document.documentElement;

  function create() {
    TestBed.resetTestingModule();
    return TestBed.inject(AccessibilityService);
  }

  beforeEach(() => {
    localStorage.clear();
    root.style.fontSize = '';
    root.classList.remove('hc', 'reduce-motion');
  });

  it('starts with the default text size and no extra options', () => {
    const service = create();
    expect(service.fontScale()).toBe(100);
    expect(service.highContrast()).toBe(false);
    expect(service.reduceMotion()).toBe(false);
  });

  it('steps the text size up and down, and stops at both ends', () => {
    const service = create();
    expect(service.canDecrease).toBe(false);

    service.increaseFont();
    expect(service.fontScale()).toBe(115);
    service.increaseFont();
    service.increaseFont();
    expect(service.fontScale()).toBe(150);
    expect(service.canIncrease).toBe(false);
    service.increaseFont();
    expect(service.fontScale()).toBe(150);

    service.decreaseFont();
    expect(service.fontScale()).toBe(130);
  });

  it('applies the choices to the page and saves them', () => {
    const service = create();
    service.increaseFont();
    service.toggleHighContrast();
    service.toggleReduceMotion();
    TestBed.tick();

    expect(root.style.fontSize).toBe('115%');
    expect(root.classList.contains('hc')).toBe(true);
    expect(root.classList.contains('reduce-motion')).toBe(true);
    expect(JSON.parse(localStorage.getItem('gold_a11y') ?? '{}')).toEqual({
      fontScale: 115,
      highContrast: true,
      reduceMotion: true,
    });
  });

  it('restores saved choices, and ignores a text size that is not offered', () => {
    localStorage.setItem('gold_a11y', JSON.stringify({ fontScale: 130, highContrast: true }));
    expect(create().fontScale()).toBe(130);
    expect(create().highContrast()).toBe(true);

    localStorage.setItem('gold_a11y', JSON.stringify({ fontScale: 999 }));
    expect(create().fontScale()).toBe(100);
  });

  it('survives broken saved data', () => {
    localStorage.setItem('gold_a11y', '{not json');
    expect(create().fontScale()).toBe(100);
  });

  it('puts everything back with reset()', () => {
    const service = create();
    service.increaseFont();
    service.toggleHighContrast();
    service.reset();
    TestBed.tick();

    expect(service.fontScale()).toBe(100);
    expect(service.highContrast()).toBe(false);
    expect(root.classList.contains('hc')).toBe(false);
  });
});

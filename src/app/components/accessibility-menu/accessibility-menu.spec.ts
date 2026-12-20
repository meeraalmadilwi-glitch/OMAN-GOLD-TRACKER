import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AccessibilityMenu } from './accessibility-menu';
import { AccessibilityService } from '../../services/accessibility.service';

describe('AccessibilityMenu', () => {
  let fixture: ComponentFixture<AccessibilityMenu>;
  let root: HTMLElement;

  const toggleButton = () => root.querySelector('button[aria-label="خيارات إمكانية الوصول"]') as HTMLButtonElement;
  const panel = () => root.querySelector('#a11y-panel');

  async function click(el: Element | null) {
    (el as HTMLElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [AccessibilityMenu] }).compileComponents();
    fixture = TestBed.createComponent(AccessibilityMenu);
    root = fixture.nativeElement;
    document.body.appendChild(root);
    fixture.detectChanges();
  });

  afterEach(() => root.remove());

  it('has a named button and a closed panel at the start', () => {
    expect(toggleButton().getAttribute('aria-label')).toBe('خيارات إمكانية الوصول');
    expect(toggleButton().getAttribute('aria-expanded')).toBe('false');
    expect(panel()).toBeNull();
  });

  it('opens and closes the panel and tells assistive technology', async () => {
    await click(toggleButton());
    expect(toggleButton().getAttribute('aria-expanded')).toBe('true');
    expect(toggleButton().getAttribute('aria-controls')).toBe('a11y-panel');
    expect(panel()).not.toBeNull();

    await click(toggleButton());
    expect(toggleButton().getAttribute('aria-expanded')).toBe('false');
    expect(panel()).toBeNull();
  });

  it('closes with Escape and gives the focus back to the button', async () => {
    await click(toggleButton());
    toggleButton().focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(toggleButton());
  });

  it('closes when the visitor clicks somewhere else on the page', async () => {
    await click(toggleButton());
    document.body.click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('changes the text size and the switches through the service', async () => {
    const service = TestBed.inject(AccessibilityService);
    await click(toggleButton());

    await click(root.querySelector('button[aria-label="تكبير النص"]'));
    expect(service.fontScale()).toBe(115);
    expect(root.textContent).toContain('115%');

    const switches = Array.from(root.querySelectorAll('button[role="switch"]'));
    expect(switches.map((s) => s.getAttribute('aria-checked'))).toEqual(['false', 'false']);
    await click(switches[0]);
    expect(service.highContrast()).toBe(true);
    expect(switches[0].getAttribute('aria-checked')).toBe('true');
  });

  it('disables "smaller" at the default size', async () => {
    await click(toggleButton());
    const smaller = root.querySelector('button[aria-label="تصغير النص"]') as HTMLButtonElement;
    expect(smaller.disabled).toBe(true);
  });
});

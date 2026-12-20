import { TestBed } from '@angular/core/testing';
import { PriceHistory } from './price-history';

describe('PriceHistory', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PriceHistory],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PriceHistory);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should show the most recent day first', () => {
    const fixture = TestBed.createComponent(PriceHistory);
    const component = fixture.componentInstance;
    component.history = [
      { date: '2026-09-21', price18k: 40, price21k: 47, price22k: 49, price24k: 53 },
      { date: '2026-09-22', price18k: 41, price21k: 48, price22k: 50, price24k: 54 },
    ];

    expect(component.reversedHistory[0].date).toBe('2026-09-22');
  });

  it('is a proper data table: it has a caption and its headers say what they cover', () => {
    const fixture = TestBed.createComponent(PriceHistory);
    fixture.componentInstance.history = [
      { date: '2026-09-21', price18k: 40, price21k: 47, price22k: 49, price24k: 53 },
      { date: '2026-09-22', price18k: 41, price21k: 48, price22k: 50, price24k: 54 },
    ];
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('caption')?.textContent).toContain('أسعار الذهب اليومية');
    expect(Array.from(root.querySelectorAll('thead th')).every((th) => th.getAttribute('scope') === 'col')).toBe(true);
    // each row starts with its date as a row header, followed by the four prices
    const rows = root.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelector('th[scope="row"]')).not.toBeNull();
    expect(rows[0].querySelectorAll('td').length).toBe(4);
  });

  it('can be scrolled with the keyboard on small screens', () => {
    const fixture = TestBed.createComponent(PriceHistory);
    fixture.detectChanges();
    const region = (fixture.nativeElement as HTMLElement).querySelector('[role="region"]');

    expect(region?.getAttribute('tabindex')).toBe('0');
    expect(region?.getAttribute('aria-label')).toBeTruthy();
  });
});

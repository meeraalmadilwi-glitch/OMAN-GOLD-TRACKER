import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { API_BASE_URL } from './config/api.config';

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('سعر الذهب اليوم في عُمان');
  });

  it('shows the prices returned by the API', async () => {
    const fixture = TestBed.createComponent(App);
    http.expectOne(`${API_BASE_URL}/prices`).flush([
      { karat: 24, pricePerGram: 53.84, currency: 'OMR' },
      { karat: 18, pricePerGram: 40.38, currency: 'OMR' },
    ]);
    http.expectOne(`${API_BASE_URL}/prices/history`).flush([]);
    await fixture.whenStable();

    expect(fixture.componentInstance.goldPrices.map((p) => p.karat)).toEqual(['18K', '24K']);
    expect(fixture.componentInstance.goldPrices[1].price).toBe(53.84);
    http.verify();
  });

  it('shows an error message when the API is unreachable', async () => {
    const fixture = TestBed.createComponent(App);
    http.expectOne(`${API_BASE_URL}/prices`).error(new ProgressEvent('error'));
    http.expectOne(`${API_BASE_URL}/prices/history`).error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(fixture.componentInstance.hasError).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).not.toBeNull();
  });

  describe('accessibility', () => {
    it('has a skip link that jumps to the main content', async () => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;

      const skip = root.querySelector('a.skip-link');
      expect(skip?.getAttribute('href')).toBe('#main-content');
      const main = root.querySelector('main');
      expect(main?.id).toBe('main-content');
      expect(main?.getAttribute('tabindex')).toBe('-1'); // so the focus can move there
    });

    it('has one h1, and every section is named by its own heading', async () => {
      const fixture = TestBed.createComponent(App);
      await fixture.whenStable();
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelectorAll('h1').length).toBe(1);
      const sections = Array.from(root.querySelectorAll('main section[aria-labelledby]'));
      expect(sections.length).toBe(5);
      for (const section of sections) {
        const heading = root.querySelector('#' + section.getAttribute('aria-labelledby'));
        expect(heading?.textContent?.trim()).toBeTruthy();
      }
    });

    it('announces once the prices have loaded, and writes price changes in words', async () => {
      const fixture = TestBed.createComponent(App);
      http.expectOne(`${API_BASE_URL}/prices`).flush([{ karat: 24, pricePerGram: 53.84, currency: 'OMR' }]);
      http.expectOne(`${API_BASE_URL}/prices/history`).flush([
        { date: '2026-09-21', price18K: 1, price21K: 1, price22K: 1, price24K: 53.75 },
        { date: '2026-09-22', price18K: 1, price21K: 1, price22K: 1, price24K: 53.84 },
      ]);
      await fixture.whenStable();
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;

      expect(root.querySelector('.sr-only[role="status"]')?.textContent).toContain('تم تحميل أسعار الذهب');
      // the ▲ arrow is hidden from screen readers; the sentence says the same in words
      expect(root.textContent).toContain('ارتفاع عن اليوم السابق بمقدار 0.090');
    });
  });
});

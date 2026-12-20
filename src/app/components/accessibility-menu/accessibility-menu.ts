import { Component, ElementRef, HostListener, inject, signal, viewChild } from '@angular/core';
import { AccessibilityService } from '../../services/accessibility.service';

// A button in the header that opens a small panel with the accessibility options.
// It follows the "disclosure" pattern: the button says if the panel is open (aria-expanded),
// Escape closes it, and the focus goes back to the button.
@Component({
  selector: 'app-accessibility-menu',
  templateUrl: './accessibility-menu.html',
  styleUrl: './accessibility-menu.css',
  imports: [],
})
export class AccessibilityMenu {
  a11y = inject(AccessibilityService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggleButton');

  isOpen = signal(false);

  toggle() {
    this.isOpen.update((open) => !open);
  }

  close(returnFocus = false) {
    this.isOpen.set(false);
    if (returnFocus) {
      this.toggleButton().nativeElement.focus();
    }
  }

  @HostListener('keydown.escape')
  onEscape() {
    if (this.isOpen()) {
      this.close(true);
    }
  }

  // Clicking anywhere else on the page closes the panel
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  // Closes the panel when the keyboard focus leaves it (Tab past the last option)
  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null;
    if (this.isOpen() && next && !this.host.nativeElement.contains(next)) {
      this.close();
    }
  }
}

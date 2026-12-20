import { Component, inject } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { AccessibilityMenu } from '../accessibility-menu/accessibility-menu';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  imports: [AccessibilityMenu],
})
export class Header {
  themeService = inject(ThemeService);

  get isDark() {
    return this.themeService.isDarkMode();
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}

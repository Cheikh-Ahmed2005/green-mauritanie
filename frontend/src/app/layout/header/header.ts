import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Lang, LanguageService } from '../../core/language.service';
import { SidebarService } from '../../core/sidebar.service';
import { Logo } from '../logo';
import { navLinks } from '../nav-links';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, TranslatePipe, Logo],
  templateUrl: './header.html',
})
export class Header {
  protected readonly language = inject(LanguageService);
  protected readonly sidebar = inject(SidebarService);
  protected readonly menuOpen = signal(false);
  protected readonly links = navLinks();
  protected readonly langs: Lang[] = ['fr', 'en', 'ar'];
}

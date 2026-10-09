import { Component } from '@angular/core';

/** Logo provisoire (à remplacer par le logo officiel dans public/). */
@Component({
  selector: 'app-logo',
  template: `
    <span class="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" class="size-9" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="#00a86b" />
        <path d="M11 27c0-9 6-15 18-16-1 11-7 17-16 17" fill="#e8b04a" />
        <path d="M13 26c3-4 7-7 11-9" stroke="#0b4d3b" stroke-width="1.8" fill="none" stroke-linecap="round" />
      </svg>
      <span class="leading-none">
        <span class="block text-lg font-extrabold tracking-tight">Green Mauritania</span>
        <span class="block text-[10px] font-semibold tracking-[0.25em] text-gold uppercase">Forum · Platform</span>
      </span>
    </span>
  `,
})
export class Logo {}

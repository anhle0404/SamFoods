import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-welcome',
  imports: [ButtonModule],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css',
})
export class Welcome { }

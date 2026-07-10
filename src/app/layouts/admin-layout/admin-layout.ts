import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { LOGO_URL } from '../../shared/common.config';

@Component({
	selector: 'app-admin-layout',
	imports: [RouterLink, RouterOutlet, NzIconModule, NzLayoutModule, NzMenuModule],
	templateUrl: '../../app.html',
	styleUrl: '../../app.css',
})
export class AdminLayout {
	isCollapsed = false;
	logoURL = LOGO_URL;
}

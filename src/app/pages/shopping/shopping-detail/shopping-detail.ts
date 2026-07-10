import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, model, OnInit, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { GalleriaModule } from 'primeng/galleria';
import { ProductService } from '../../../services/product-service';
import { environment } from '../../../environments/environment';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ProductModel } from '../../../models/product-model';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonComponent, NzButtonModule } from "ng-zorro-antd/button";
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { Router } from '@angular/router';
import { FAVOURITE_KEY, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../../shared/common.config';

@Component({
	selector: 'app-shopping-detail',
	imports: [
		CommonModule,
		FormsModule,
		BreadcrumbModule,
		GalleriaModule,
		NzIconModule,
		// NzButtonComponent,
		NzButtonModule,
		InputNumberModule,
		NzTabsModule,
		NzBreadCrumbModule,
		NzListModule,
		NzCollapseModule
	],
	templateUrl: './shopping-detail.html',
	styleUrl: './shopping-detail.css',
	standalone: true,
	providers: [
		ProductService
	]
})
export class ShoppingDetail implements OnInit {

	private productService = inject(ProductService);
	private notification = inject(NzNotificationService);
	private router = inject(Router);
	private cdr = inject(ChangeDetectorRef);

	items: MenuItem[] | undefined;
	home: MenuItem | undefined;

	product: any = {};
	productImages: any = model([]);
	// images: any = model([]);
	responsiveOptions: any[] = [];

	shopingCarts: any[] = [];
	quantityBuy: number = 1;

	ngOnInit() {
		this.items = [
			{ label: 'Electronics' },
			{ label: 'Computer' },
			{ label: 'Accessories' },
			{ label: 'Keyboard' },
			{ label: 'Wireless' }
		];
		this.home = { label: 'Trang chủ', icon: 'pi pi-home' };

		this.lodaProductDetail(3);

	}

	lodaProductDetail(id: number) {
		this.productService.getByID(id).subscribe({
			next: (res) => {
				// this.unitCounts = res.data;

				this.product = res.data;

				//Get danh sách nguyên liệu
				// const productIngres = res.data.productIngres || [];
				// productIngres.forEach((item: any) => {
				// 	this.addIngredient(item);
				// });

				// //Get danh sách quy trình
				// const productProcess = res.data.productProcess || [];
				// productProcess.forEach((item: any) => {
				// 	this.addProcessRecipe(item);
				// });

				//Get danh sách Image
				const urlImage = environment.host + 'api/shared/productimages';
				const productImages = res.data.productImages || [];
				this.productImages.set(productImages.map((item: any) => ({
					...item,
					Url: urlImage + `/${item.ProductCode}/${item.FileName}`,
					ThumbUrl: urlImage + `/${item.ProductCode}/${item.FileName}`

					// itemImageSrc: urlImage + `/${item.ProductCode}/${item.FileName}`,
					// thumbnailImageSrc: urlImage + `/${item.ProductCode}/${item.FileName}`,
					// alt: 'Description for Image 1',
					// title: 'Title 1'
				})));

				// this.productImages = images;
				// this.productImages.set(images);
				// this.productImages.set(images);
				// console.log(this.productImages, images)
				console.log(this.product);

				this.cdr.detectChanges();
			},
			error: (err) => {
				this.notification.create(
					NOTIFICATION_TYPE_MAP[err.status] || 'error',
					NOTIFICATION_TITLE_MAP[err.status as RESPONSE_STATUS] || 'Lỗi',
					err?.error?.message || `${err.error}\n${err.message}`,
					{
						nzStyle: { whiteSpace: 'pre-line' }
					}
				);
			}
		})
	}

	isFavourite(item: any): boolean {
		let favourites = localStorage.getItem(FAVOURITE_KEY);
		let list = favourites ? JSON.parse(favourites) : [];

		return list.some((x: any) => x.id === item.id);
	}
	onAddFavourite(item: any) {
		let favourites = localStorage.getItem(FAVOURITE_KEY);
		let list = favourites ? JSON.parse(favourites) : [];

		const index = list.findIndex((x: any) => x.id === item.id);

		if (index > -1) {
			list.splice(index, 1);
		} else list.push(item);

		localStorage.setItem(FAVOURITE_KEY, JSON.stringify(list));
	}

	onAddToCart(item: any, router: string = '') {
		this.productService.onAddToCart(item, router);
	}
}

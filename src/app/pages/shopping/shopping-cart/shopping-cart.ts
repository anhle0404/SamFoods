import { CommonModule } from '@angular/common';
import { Component, computed, EventEmitter, inject, OnInit, Output, signal } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonComponent, NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzListModule } from 'ng-zorro-antd/list';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InvoiceDetailModel } from '../../../models/invoice-detail-model';
import { NzFormModule } from 'ng-zorro-antd/form';
import { InvoiceService } from '../../../services/invoice-service';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { CART_PRODUCT_KEY, FAVOURITE_KEY, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../../shared/common.config';


@Component({
	selector: 'app-shopping-cart',
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NzGridModule,
		FormsModule,
		NzIconModule,
		NzButtonComponent,
		ButtonModule,
		InputNumberModule,
		NzListModule,
		NzCardModule,
		NzFormModule,
		NzInputModule
	],
	templateUrl: './shopping-cart.html',
	styleUrl: './shopping-cart.css',
	standalone: true,
})
export class ShoppingCart implements OnInit {
	private invoiceService = inject(InvoiceService)
	private formBuilder = inject(NonNullableFormBuilder);
	private notification = inject(NzNotificationService);
	favouriteKey = 'favourite_products';
	cartProductKey = 'cart_products';
	shopingCarts = signal<InvoiceDetailModel[]>([]);
	totalAmount = computed(() => {
		return this.shopingCarts().reduce((sum, item) => sum + item.TotalPrice, 0);
	});

	validateForm = this.formBuilder.group({
		CustomerName: this.formBuilder.control('', [Validators.required]),
		PhoneNumber: this.formBuilder.control('', [Validators.required]),
		Address: this.formBuilder.control('', [Validators.required]),
		Note: this.formBuilder.control(''),
	});

	ngOnInit(): void {
		this.loadShoppingCards();
	}

	loadShoppingCards() {
		let cartValue = localStorage.getItem(this.cartProductKey);
		this.shopingCarts.set(cartValue ? JSON.parse(cartValue) : []);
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

	caculatorTotalPrice(item: any) {
		item.TotalPrice = item.Quantity * item.UnitPrice;
		this.totalAmount = computed(() => {
			return this.shopingCarts().reduce((sum, item) => sum + item.TotalPrice, 0);
		});

	}

	saveData() {
		if (this.validateForm.valid) {

			// this.saveData(data);
			const data = {
				...this.validateForm.value,
				InvoiceDetails: this.shopingCarts()
			}

			console.log('submit', data);
			this.invoiceService.saveData(data).subscribe({
				next: (res) => {
					localStorage.removeItem(CART_PRODUCT_KEY);
					this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);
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
		} else {
			Object.values(this.validateForm.controls).forEach(control => {
				if (control.invalid) {
					control.markAsDirty();
					control.updateValueAndValidity({ onlySelf: true });
				}
			});
		}
	}
}

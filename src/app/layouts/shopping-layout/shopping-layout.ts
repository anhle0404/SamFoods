import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, computed, inject, OnInit } from "@angular/core";
import { Router, RouterOutlet, RouterLinkWithHref } from "@angular/router";
import { NzFloatButtonModule } from "ng-zorro-antd/float-button";
import { AvatarModule } from "primeng/avatar";
import { ButtonModule } from "primeng/button";
import { MegaMenuModule } from "primeng/megamenu";
import { NzInputModule, NzInputSearchEvent } from "ng-zorro-antd/input";
import { NzAutocompleteComponent, NzAutocompleteModule } from "ng-zorro-antd/auto-complete";
import { SelectButtonModule } from "primeng/selectbutton";
import { NzDropdownModule } from "ng-zorro-antd/dropdown";
import { NzIconModule } from "ng-zorro-antd/icon";
import { MegaMenuItem } from "primeng/api";
import { FormsModule } from "@angular/forms";
import { NzCardModule } from "ng-zorro-antd/card";
import { NzBadgeModule } from "ng-zorro-antd/badge";
import { ShoppingCart } from "../../pages/shopping/shopping-cart/shopping-cart";
import { CategoryService } from "../../services/category-service";
import { NzNotificationService } from "ng-zorro-antd/notification";
import { LOGO_URL, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS, SOCIALS } from "../../shared/common.config";
import { ProductService } from "../../services/product-service";
import { HistorySearchService } from "../../services/history-search-service";

@Component({
	selector: 'app-shopping-layout',
	imports: [
		CommonModule,
		FormsModule,
		RouterOutlet,
		AvatarModule,
		ButtonModule,
		MegaMenuModule,
		SelectButtonModule,
		NzDropdownModule,
		NzIconModule,
		NzInputModule,
		NzAutocompleteModule,
		NzFloatButtonModule,
		NzCardModule,
		NzBadgeModule,
		ShoppingCart,
		RouterLinkWithHref
	],
	templateUrl: './shopping-layout.html',
	styleUrl: './shopping-layout.css',
	// template: '',
	standalone: true,
	providers: [
		CategoryService,
		ProductService,
		HistorySearchService
	]
})
export class ShoppingLayout implements OnInit {

	private productService = inject(ProductService);
	private categoryService = inject(CategoryService);
	private historySearchService = inject(HistorySearchService);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);
	private router = inject(Router);
	megaMenuItems: MegaMenuItem[] | undefined;
	responsiveOptions: any[] | undefined;
	products: any[] = [];
	productNews: any[] = [];
	productBestSellers: any[] = [];

	options: any[] = ['list', 'grid'];
	layout = this.options[0];
	keyword = '';

	// autoCompleteKeywords = [
	// 	{ label: 'Lucy', value: 'lucy' },
	// 	{ label: 'Jack', value: 'jack' }
	// ];

	autoCompleteKeywords: string[] = [];
	optionKeywordss = ['Burns Bay Road', 'Downing Street', 'Wall Street'];

	isVisibleShopingCard = false;
	// shopingCarts: any[] = [];
	totalQuantity = computed(() =>
		this.productService.carts().reduce((sum, item) => sum + item.Quantity, 0)
	);

	logoURL = LOGO_URL;
	socials = SOCIALS;

	constructor() {
		this.loadHistorySearch();

	}

	ngOnInit(): void {
		// this.loadHistorySearch();
		this.initMenuItems();
		this.loadShoppingCards();
	}

	initMenuItems() {
		this.megaMenuItems = [
			{
				label: 'Hàng mới',
				command: () => {
					this.router.navigate(['/home']);
				}
			},
			{
				label: 'Bán chạy',
			},
			// {
			// 	label: 'Sports',
			// 	// icon: 'pi pi-clock',
			// 	items: [
			// 		[
			// 			{
			// 				label: 'Football',
			// 				items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Running',
			// 				items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Swimming',
			// 				items: [{ label: 'Kickboard' }, { label: 'Nose Clip' }, { label: 'Swimsuits' }, { label: 'Paddles' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Tennis',
			// 				items: [{ label: 'Balls' }, { label: 'Rackets' }, { label: 'Shoes' }, { label: 'Training' }]
			// 			}
			// 		]
			// 	]
			// },
			// {
			// 	label: 'Sports',
			// 	// icon: 'pi pi-clock',
			// 	items: [
			// 		[
			// 			{
			// 				label: 'Football',
			// 				items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Running',
			// 				items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Swimming',
			// 				items: [{ label: 'Kickboard' }, { label: 'Nose Clip' }, { label: 'Swimsuits' }, { label: 'Paddles' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Tennis',
			// 				items: [{ label: 'Balls' }, { label: 'Rackets' }, { label: 'Shoes' }, { label: 'Training' }]
			// 			}
			// 		]
			// 	]
			// },
			// {
			// 	label: 'Sports',
			// 	icon: 'pi pi-clock',
			// 	items: [
			// 		[
			// 			{
			// 				label: 'Football',
			// 				items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Running',
			// 				items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Swimming',
			// 				items: [{ label: 'Kickboard' }, { label: 'Nose Clip' }, { label: 'Swimsuits' }, { label: 'Paddles' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Tennis',
			// 				items: [{ label: 'Balls' }, { label: 'Rackets' }, { label: 'Shoes' }, { label: 'Training' }]
			// 			}
			// 		]
			// 	]
			// },
			// {
			// 	label: 'Sports',
			// 	icon: 'pi pi-clock',
			// 	items: [
			// 		[
			// 			{
			// 				label: 'Football',
			// 				items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Running',
			// 				items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Swimming',
			// 				items: [{ label: 'Kickboard' }, { label: 'Nose Clip' }, { label: 'Swimsuits' }, { label: 'Paddles' }]
			// 			}
			// 		],
			// 		[
			// 			{
			// 				label: 'Tennis',
			// 				items: [{ label: 'Balls' }, { label: 'Rackets' }, { label: 'Shoes' }, { label: 'Training' }]
			// 			}
			// 		]
			// 	]
			// }
		];

		this.categoryService.getData().subscribe({
			next: (res) => {
				const categoryRoot = res.data.filter((x: any) => x.ParentID === 0 && x.IsDeleted === 0);
				this.megaMenuItems?.push(
					{
						label: 'Sports',
						// icon: 'pi pi-clock',
						items: [
							[
								{
									label: 'Football',
									items: [{ label: 'Kits' }, { label: 'Shoes' }, { label: 'Shorts' }, { label: 'Training' }]
								}
							],
							[
								{
									label: 'Running',
									items: [{ label: 'Accessories' }, { label: 'Shoes' }, { label: 'T-Shirts' }, { label: 'Shorts' }]
								}
							],
							[
								{
									label: 'Swimming',
									items: [{ label: 'Kickboard' }, { label: 'Nose Clip' }, { label: 'Swimsuits' }, { label: 'Paddles' }]
								}
							],
							[
								{
									label: 'Tennis',
									items: [{ label: 'Balls' }, { label: 'Rackets' }, { label: 'Shoes' }, { label: 'Training' }]
								}
							]
						]
					},
				)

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

	loadShoppingCards() {
		// for (let i = 0; i < 10; i++) {
		// 	const item = {
		// 		href: 'https://ant.design',
		// 		title: `ant design part)`,
		// 		avatar: 'https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png',
		// 		description: 'Ant Design, a design language for background applications, is refined by Ant UED Team.',
		// 		content:
		// 			'We supply a series of design principles, practical patterns and high quality design resources ' +
		// 			'(Sketch and Axure), to help people create their product prototypes beautifully and efficiently.'
		// 	}
		// 	this.dataShopingCards.push(item);
		// }

		// let cartValue = localStorage.getItem(this.cartProductKey);
		// this.shopingCarts = cartValue ? JSON.parse(cartValue) : [];
	}

	loadHistorySearch() {
		this.historySearchService.getData().subscribe({
			next: (res) => {
				console.log('res.data:', res.data);
				// this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);
				// this.modal.close(this.validateForm.value);

				this.optionKeywordss = res.data.map((item: any) => item.Keyword);
				this.autoCompleteKeywords = this.optionKeywordss;
				this.cdr.detectChanges();
			},
			error: (err) => {
				// this.loading.set(false);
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

	onCloseShoppingCard() {
		this.isVisibleShopingCard = false;
	}

	onChange(value: string): void {
		this.autoCompleteKeywords = this.optionKeywordss.filter(option => option.toLowerCase().indexOf(value.toLowerCase()) !== -1);
	}

	onSearch(event: NzInputSearchEvent): void {

		const data = {
			ID: 0,
			Keyword: event.value
		};

		this.historySearchService.saveData(data).subscribe({
			next: (res) => {
				console.log('res.data:', res.data);
				// this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);
				// this.modal.close(this.validateForm.value);
				this.loadHistorySearch();
			},
			error: (err) => {
				// this.loading.set(false);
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
}

import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { ProductService } from '../../services/product-service';
import { CategoryService } from '../../services/category-service';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { MegaMenuItem } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet, RouterLink } from '@angular/router';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzCarouselModule } from 'ng-zorro-antd/carousel';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzFloatButtonModule } from 'ng-zorro-antd/float-button';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzListModule } from 'ng-zorro-antd/list';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { CarouselModule } from 'primeng/carousel';
import { DataViewModule } from 'primeng/dataview';
import { MegaMenuModule } from 'primeng/megamenu';
import { PanelModule } from 'primeng/panel';
import { RippleModule } from 'primeng/ripple';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { CART_PRODUCT_KEY, FAVOURITE_KEY, IMAGE_URL, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../shared/common.config';
import { PromtionService } from '../../services/promtion-service';

@Component({
	selector: 'app-shopping',
	imports: [
		CommonModule,
		FormsModule,
		AvatarModule,
		ButtonModule,
		MegaMenuModule,
		RippleModule,
		CarouselModule,
		TagModule,
		DataViewModule,
		SelectButtonModule,
		NzDropdownModule,
		NzIconModule,
		NzInputModule,
		NzAutocompleteModule,
		NzCarouselModule,
		NzBadgeModule,
		NzCardModule,
		NzListModule,
		NzFloatButtonModule,
		PanelModule,
		NzGridModule,
		RouterLink
	],
	templateUrl: './shopping.html',
	styleUrl: '../../layouts/shopping-layout/shopping-layout.css',
	standalone: true,
	providers: [
		ProductService,
		CategoryService
	]
})
export class Shopping {
	private productService = inject(ProductService);
	private categoryService = inject(CategoryService);
	private promotionService = inject(PromtionService);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);
	megaMenuItems: MegaMenuItem[] | undefined;
	responsiveOptions: any[] | undefined;
	products: any[] = [];
	productNews: any[] = [];
	productBestSellers: any[] = [];

	options: any[] = ['list', 'grid'];
	layout = this.options[0];
	keyword = '';

	autoCompleteKeywords = [
		{ label: 'Lucy', value: 'lucy' },
		{ label: 'Jack', value: 'jack' }
	];

	carouselImages = [
		'https://api.muji.com.vn/media/mageplaza/bannerslider/banner/image/v/a/vali_trong_suo_t_1.png',
		'assets/image/rocking_chair_-_restock_1.webp',
		'assets/image/combo_10_tu_i_my_bag.webp'
	];


	// shoppingNumber = 5;
	isVisibleShopingCard = false;
	shopingCarts: any[] = [];

	ngOnInit(): void {
		this.initMenuItems();
		this.loadPromotion();
		this.loadProducts();
		this.loadShoppingCards();
	}

	initMenuItems() {
		this.megaMenuItems = [
			{
				label: 'Hàng mới',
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

	loadProducts() {
		this.productService.getData().subscribe({
			next: (res) => {
				// console.log('loadData:', res.data);

				const data = res.data.map((item: any) => ({
					...item,
					ImageURL: environment.host + item.ImageURL,
				}))

				for (let i = 0; i < 20; i++) {
					data.push({
						...data[i % data.length], // lặp lại item
					});
				}

				this.productNews = data;
				this.productBestSellers = data;

				const grouped = Object.values(
					data.reduce((a: any, b: any) => {
						(a[b.CategoryID] ??= {
							categoryID: b.CategoryID,
							categoryName: b.CategoryName,
							data: []
						}).data.push(b);

						return a;

					}, {})
				);

				this.products = grouped;

				// this.products.set(grouped);
				// console.log('products:', this.products);
				// console.log('grouped:', grouped);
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
		});

		this.responsiveOptions = [
			{
				breakpoint: '1400px',
				numVisible: 2,
				numScroll: 1
			},
			{
				breakpoint: '1199px',
				numVisible: 3,
				numScroll: 1
			},
			{
				breakpoint: '767px',
				numVisible: 2,
				numScroll: 1
			},
			{
				breakpoint: '575px',
				numVisible: 1,
				numScroll: 1
			}
		];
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

		let cartValue = localStorage.getItem(CART_PRODUCT_KEY);
		this.shopingCarts = cartValue ? JSON.parse(cartValue) : [];
	}

	loadPromotion() {
		const imageURL = IMAGE_URL + '/promotion';
		this.promotionService.getData().subscribe({
			next: (res) => {
				this.carouselImages = res.data
					.filter((item: any) => item.BannerImg)
					.map((item: any) => `${imageURL}/${item.PromotionCode}/${item.BannerImg}`);

				// console.log("this.carouselImages:", this.carouselImages);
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
		});
	}

	getSeverity(status: string) {
		switch (status) {
			case '1':
				return 'success';
			case '2':
				return 'warn';
			case '3':
				return 'danger';
			default:
				return 'info';

		}
	}

	onCloseShoppingCard() {
		this.isVisibleShopingCard = false;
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

	isFavourite(item: any): boolean {
		let favourites = localStorage.getItem(FAVOURITE_KEY);
		let list = favourites ? JSON.parse(favourites) : [];

		return list.some((x: any) => x.id === item.id);
	}

	onAddToCart(item: any) {
		this.productService.onAddToCart(item);
	}
}

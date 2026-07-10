import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CART_PRODUCT_KEY } from '../shared/common.config';
import { Router } from '@angular/router';

@Injectable({
	providedIn: 'root',
})
export class ProductService {
	private _carts = signal<any[]>([]);

	carts = this._carts.asReadonly();


	private url = environment.host + 'api/product';
	private router = inject(Router);

	constructor(private http: HttpClient) { }

	getData(keyword: any = ''): Observable<any> {
		return this.http.get<any>(this.url, { params: new HttpParams().set("keyword", keyword) });
	}

	getByID(id: number): Observable<any> {
		return this.http.get<any>(`${this.url}/${id}`);
	}

	saveData(data: any): Observable<any> {
		return this.http.post<any>(`${this.url}/save-data`, data);
	}

	getImages(productID: number): Observable<any> {
		return this.http.get<any>(`${this.url}/images`,
			{
				params: new HttpParams()
					.set('productID', productID),
			}
		);
	}


	uploadFile(files: File[], productID: number, productImageRemoves: string): Observable<any> {
		const formData = new FormData();
		if (files) {
			Array.from(files).forEach(file => {
				formData.append('files', file);
			});
		}

		formData.append('ProductID', productID.toString());
		formData.append('ProductImageRemoves', productImageRemoves.toString());
		return this.http.post<any>(`${this.url}/upload-file`, formData);
	}

	onAddToCart(item: any, router: string = '') {
		let cartValue = localStorage.getItem(CART_PRODUCT_KEY);
		this._carts.set(cartValue ? JSON.parse(cartValue) : []);

		// const existItem = this._carts().find((x: any) => x.ProductID === item.ID);

		// if (existItem) {
		// 	existItem.Quantity += 1;
		// 	existItem.TotalPrice = existItem.UnitPrice * existItem.Quantity;
		// } else {
		// 	let invoiceDetail = {
		// 		...item,
		// 		ID: 0,
		// 		ProductID: item.ID,
		// 		Quantity: 1,
		// 		TotalPrice: item.UnitPrice * 1,
		// 	};

		// 	this._carts().push(invoiceDetail);
		// }


		// localStorage.setItem(CART_PRODUCT_KEY, JSON.stringify(this._carts()));
		// if (router) this.router.navigate([router]);


		this._carts.update((carts) => {
			// const index = carts.findIndex(x => x.ProductID === item.ID);
			const existItem = this._carts().find((x: any) => x.ProductID === item.ID);

			if (existItem) {
				existItem.Quantity += 1;
				existItem.TotalPrice = existItem.UnitPrice * existItem.Quantity;
			} else {
				carts.push({
					...item,
					ProductID: item.ID,
					Quantity: 1,
					TotalPrice: item.UnitPrice,
				});
			}

			localStorage.setItem(CART_PRODUCT_KEY, JSON.stringify(carts));
			if (router) this.router.navigate([router]);
			return [...carts];
		});
	}
}

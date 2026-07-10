import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { ProductService } from '../../../services/product-service';
import { FormArray, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { CommonModule } from '@angular/common';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';
import { CategoryService } from '../../../services/category-service';
import { UnitCountService } from '../../../services/unit-count-service';
import { NzTreeNodeOptions } from 'ng-zorro-antd/tree';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { environment } from '../../../environments/environment';
import { IMAGE_URL, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../../shared/common.config';

@Component({
	selector: 'app-product-detail',
	imports: [
		CommonModule,
		NzIconModule,
		ReactiveFormsModule,
		NzFormModule,
		NzInputModule,
		NzInputNumberModule,
		NzButtonModule,
		NzTabsModule,
		NzSelectModule,
		NzTreeSelectModule,
		NzUploadModule
	],
	templateUrl: './product-detail.html',
	styleUrl: './product-detail.css',
	providers: [
		ProductService,
		CategoryService,
		UnitCountService
	]
})
export class ProductDetail {
	private productService = inject(ProductService);
	private categoryService = inject(CategoryService);
	private unitService = inject(UnitCountService);
	private fb = inject(NonNullableFormBuilder);
	private modal = inject(NzModalRef<ProductDetail>);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);

	@Input() product: any = {};

	validateForm = this.fb.group({
		ID: [0],
		CategoryID: ['0', Validators.required],
		STT: [0, Validators.required],
		ProductCode: ['', Validators.required],
		ProductName: ['', Validators.required],
		Status: [1, Validators.required],
		UnitPrice: [0, Validators.required],
		Origin: ['', Validators.required],
		Descriptions: ['',],
		Weight: [0, Validators.required],
		UnitCountID: [0, Validators.required],
		StorageInstructions: [''],

		ProductIngredients: this.fb.array([]),
		ProductProcessingRecipes: this.fb.array([]),
	});

	categoryNodes: NzTreeNodeOptions[] = [];
	unitCounts: any[] = [];

	productFileList: NzUploadFile[] = [];
	productFileRemoves: any[] = [];

	get ingredients(): FormArray {
		return this.validateForm.get('ProductIngredients') as FormArray;
	}

	get processRecipes(): FormArray {
		return this.validateForm.get('ProductProcessingRecipes') as FormArray;
	}


	ngOnInit(): void {
		this.loadCombo();

		this.product = this.modal.getConfig().nzData?.product;
		// console.log('product:', this.product);
		if (this.product) {
			const productEdit = {
				...this.product,
				CategoryID: this.product.CategoryID.toString()
			};

			this.validateForm.patchValue(productEdit);

			this.lodaProductDetail(this.product.ID);
			// this.loadImage(this.product.ID);

			// this.addIngredient();
			// this.addProcessRecipe();
		} else {
			this.addIngredient();
			this.addProcessRecipe();
		}
	}

	handleOk() {

		// console.log('this.validateForm:', this.validateForm.value);
		// console.log('this.validateForm.valid:', this.validateForm.valid);

		// console.log("this.productFileList:", this.productFileList);
		if (this.validateForm.valid) {
			this.saveData(this.validateForm.value);

		} else {
			// Object.values(this.validateForm.controls).forEach(control => {
			// 	if (control.invalid) {
			// 		control.markAsDirty();
			// 		control.updateValueAndValidity({ onlySelf: true });
			// 	}
			// });

			Object.values(this.validateForm.controls).forEach(control => {
				if (control instanceof FormArray) {
					control.controls.forEach(group => {
						if (group instanceof FormGroup) {
							Object.values(group.controls).forEach(c => {
								c.markAsDirty();
								c.markAsTouched();
								c.updateValueAndValidity({ onlySelf: true });
							});
						}
					});
				} else {
					control.markAsDirty();
					control.markAsTouched();
					control.updateValueAndValidity({ onlySelf: true });
				}

			});
		}
	}

	handleCancel() {
		this.modal.close(this.validateForm.value);
	}

	saveData(data: any) {
		this.productService.saveData(data).subscribe({
			next: (res) => {
				// console.log('res:', res);
				// this.loading.set(false);
				// this.visibleModal.set(false);
				// this.loadData();

				this.uploadFile(res.data.ID);
				this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);

				this.modal.close(this.validateForm.value);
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

	loadCombo() {
		this.categoryService.getData().subscribe({
			next: (res) => {
				console.log('res:', res.data);
				// this.categoryNodes = this.getTreeNodeOptions(res.data);

				const data = res.data;
				const map = new Map<number, NzTreeNodeOptions>();
				const roots: NzTreeNodeOptions[] = [];

				// tạo node trước
				data.forEach((item: any) => {
					map.set(item.ID, {
						title: item.CategoryName,
						key: item.ID.toString(),
						value: item.ID
					});
				});

				// build tree
				data.forEach((item: any) => {
					const node = map.get(item.ID)!;
					if (item.ParentID === 0) {
						roots.push(node);
					} else {
						const parent = map.get(item.ParentID);
						if (parent) {
							if (!parent.children) {
								parent.children = [];
							}
							parent.children.push(node);
						}
					}
				});

				this.categoryNodes = roots;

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


		this.unitService.getData().subscribe({
			next: (res) => {
				this.unitCounts = res.data;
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

	lodaProductDetail(id: number) {
		this.productService.getByID(id).subscribe({
			next: (res) => {
				// this.unitCounts = res.data;

				//Get danh sách nguyên liệu
				const productIngres = res.data.productIngres || [];
				productIngres.forEach((item: any) => {
					this.addIngredient(item);
				});

				//Get danh sách quy trình
				const productProcess = res.data.productProcess || [];
				productProcess.forEach((item: any) => {
					this.addProcessRecipe(item);
				});

				//Get danh sách Image
				// const urlImage = environment.host + 'api/shared/productimages';
				const urlImage = IMAGE_URL + '/product';
				const productImages = res.data.productImages || [];
				this.productFileList = productImages.map((item: any) => ({
					uid: item.ID,
					name: item.FileName,
					status: 'done',
					url: urlImage + `/${item.ProductCode}/${item.FileName}`,
					thumbUrl: urlImage + `/${item.ProductCode}/${item.FileName}`
				}));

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

	loadImage(productID: number) {
		// this.productFileList = [
		// 	{
		// 		uid: '-1',
		// 		name: 'yyy.png',
		// 		status: 'done',
		// 		url: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png',
		// 		thumbUrl: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png'
		// 	},
		// ]

		// const urlImage = environment.host + 'api/shared/productimages';
		const urlImage = IMAGE_URL;

		this.productService.getImages(productID).subscribe({
			next: (res) => {
				this.productFileList = res.data.map((item: any) => ({
					uid: item.ID,
					name: item.FileName,
					status: 'done',
					url: urlImage + `/${item.ProductCode}/${item.FileName}`,
					thumbUrl: urlImage + `/${item.ProductCode}/${item.FileName}`
				}));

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
	addIngredient(data: any = { ID: 0, IngredientName: '', Quantity: 0, UnitCountID: 0 }) {
		this.ingredients.push(
			this.fb.group({
				// ID: [data.ID],
				IngredientName: [data.IngredientName, Validators.required],
				Quantity: [data.Quantity, Validators.required],
				UnitCountID: [data.UnitCountID, Validators.required],
			})
		);
	}

	removeIngredient(index: number) {
		this.ingredients.removeAt(index);
	}

	addProcessRecipe(data: any = { ID: 0, Step: 1, StepName: '', Description: '' }) {
		let step = data.Step;
		let stepName = data.StepName;
		if (data.ID <= 0) {
			step = this.processRecipes.length + 1;
			stepName = `Bước ${step}`;
		}

		this.processRecipes.push(this.fb.group({
			// ID: [data.ID],
			Step: [step, Validators.required],
			StepName: [stepName, Validators.required],
			Description: [data.Description, Validators.required]
		}));
	}

	removeProcessRecipe(index: number) {
		this.processRecipes.removeAt(index);
	}

	handleFileUpload = (file: NzUploadFile): boolean => {
		// this.productFileList = [...this.productFileList, file];

		const reader = new FileReader();
		reader.readAsDataURL(file as any);
		reader.onload = () => {
			file.thumbUrl = reader.result as string; // 👈 QUAN TRỌNG
			this.productFileList = [...this.productFileList, file];
		};

		console.log("this.productFileList:", this.productFileList);
		return false; // không gọi nzAction
	};


	onRemoveFile = (file: NzUploadFile): boolean => {
		// this.productFileList = [...this.productFileList, file];

		// console.log("this.remove:", file);

		this.productFileRemoves.push(
			{
				ID: file.uid,
				IsDeleted: true
			}
		)
		return true; // không gọi nzAction
	};

	uploadFile(productID: number) {
		const files: File[] = this.productFileList
			.map(f => f.originFileObj as File)
			.filter(f => !!f);

		// let fileDeletes = this.productFileRemoves.join(',');

		// console.log('uploadFile files:', files);
		console.log('fileDelete:', JSON.stringify(this.productFileRemoves));
		// console.log('paymentOrderID:', paymentOrderID);
		this.productService.uploadFile(files, productID, JSON.stringify(this.productFileRemoves)).subscribe({
			next: (res) => {
				console.log('res file:', res);
			},
			error: (err) => {
				// this.notification.error(NOTIFICATION_TITLE.error, err?.error?.message || err?.message);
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

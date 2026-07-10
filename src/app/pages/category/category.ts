import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, model, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MenuItem, PrimeIcons, TreeNode } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { TreeTable, TreeTableModule } from 'primeng/treetable';
import { ContextMenuModule } from 'primeng/contextmenu';

import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzFormLayoutType, NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzNotificationService } from 'ng-zorro-antd/notification';

import { CategoryService } from '../../services/category-service';
import { CategoryModel } from '../../models/category-model';
import { NzTreeNodeOptions } from 'ng-zorro-antd/tree';
import { ColumnTable } from '../../models/column-table';
import { IMAGE_URL, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../shared/common.config';
import { environment } from '../../environments/environment';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';



interface NodeEvent {
	originalEvent: Event;
	node: TreeNode;
}

@Component({
	selector: 'app-category',
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		Menubar,
		TreeTableModule,
		ContextMenuModule,
		NzIconModule,
		NzButtonModule,
		NzModalModule,
		NzButtonModule,
		NzFormModule,
		NzInputModule,
		NzInputNumberModule,
		NzCheckboxModule,
		NzTreeSelectModule,
		NzGridModule,
		NzUploadModule
	],
	templateUrl: './category.html',
	styleUrl: './category.css',
	standalone: true,
	providers: [
		CategoryService,
	]
})


export class Category implements OnInit {
	private categoryService = inject(CategoryService);
	private formBuilder = inject(NonNullableFormBuilder);
	private modal = inject(NzModalService);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);


	isShowModal = false;
	isMobile = false;

	menuBars: MenuItem[] = [];

	categorys: TreeNode[] = [];
	category = signal<CategoryModel>({});
	categoryNodes: NzTreeNodeOptions[] = [];

	visibleModal = model(false);
	loading = signal(false);
	isLoadingData = signal(false);

	validateForm = this.formBuilder.group({
		ID: this.formBuilder.control(0),
		STT: this.formBuilder.control(1, [Validators.required]),
		CategoryCode: this.formBuilder.control('', [Validators.required]),
		CategoryName: this.formBuilder.control('', [Validators.required]),
		ParentID: this.formBuilder.control('0'),
		IsDeleted: this.formBuilder.control(true),
	});

	isHorizontal = false;
	cols!: ColumnTable[];
	selectedNode!: TreeNode;
	contextMenu!: MenuItem[];

	categoryFiles: NzUploadFile[] = [];


	ngOnInit(): void {
		this.initMenuBar();
		this.initFormGroup();
		this.loadData();
	}

	initMenuBar() {
		this.menuBars = [
			{
				label: 'Thêm',
				icon: 'fa-solid fa-circle-plus fa-lg text-success',
				// visible: this.permissionService.hasPermission(""),

				command: () => {
					this.onCreate();
				},
			},
			{
				label: 'Sửa',
				icon: 'fa-solid fa-file-pen fa-lg text-primary',
				// visible: this.permissionService.hasPermission(""),
				command: () => {
					this.onEdit();
				}
			},

			{
				label: 'Xóa',
				icon: 'fa-solid fa-trash fa-lg text-danger',
				// visible: this.permissionService.hasPermission(""),
				command: () => {
					this.onDelete();
				}
			},
		]
	}

	initFormGroup() {

	}

	loadData() {

		this.isLoadingData.set(true);
		this.categoryService.getData().subscribe({
			next: (res) => {
				// console.log('res:', res.data);

				this.categorys = this.getTreeNodeData(res.data);
				this.categoryNodes = this.getTreeNodeOptions(res.data);

				this.cdr.detectChanges();
				// console.log('this.categorys:', this.categorys);
				// console.log('this.categoryNodes:', this.categoryNodes);

				this.isLoadingData.set(false);
			},
			error: (err) => {
				this.isLoadingData.set(false);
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

		this.cols = [
			{ field: 'STT', header: 'STT' },
			{ field: 'CategoryCode', header: 'Mã danh mục' },
			{ field: 'CategoryName', header: 'Tên danh mục' },
			{ field: 'IsDeleted', header: 'Trạng thái' }
		];

		this.contextMenu = [
			{ label: 'Sửa', icon: 'fa-solid fa-file-pen', command: (event) => this.onEdit() },
			{ label: 'Xóa', icon: 'fa-solid fa-trash', command: (event) => this.onDelete() }
		];
	}

	getTreeNodeData(data: any[]): TreeNode[] {
		const map = new Map<number, TreeNode>();
		const roots: TreeNode[] = [];

		// tạo node
		data.forEach(item => {
			map.set(item.ID, {
				data: item,
				children: []
			});

		});

		// build parent-child
		data.forEach(item => {
			const node = map.get(item.ID)!;
			if (item.ParentID === 0 || item.ParentID === null) {
				roots.push(node);
			} else {
				const parent = map.get(item.ParentID);
				if (parent) {
					parent.children!.push(node);
				}
			}
		});

		return roots;
	}

	getTreeNodeOptions(data: any[]): NzTreeNodeOptions[] {
		const map = new Map<number, NzTreeNodeOptions>();
		const roots: NzTreeNodeOptions[] = [];

		// tạo node trước
		data.forEach(item => {
			map.set(item.ID, {
				title: item.CategoryName,
				key: item.ID.toString(),
				value: item.ID
			});
		});

		// build tree
		data.forEach(item => {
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

		return roots;
	}

	onCreate() {
		this.visibleModal.set(true);
	}

	onEdit() {
		// console.log('selectedNode:', this.selectedNode);
		const item = this.selectedNode.data;
		this.visibleModal.set(true);
		this.validateForm.patchValue({
			ID: item.ID,
			STT: item.STT,
			CategoryCode: item.CategoryCode,
			CategoryName: item.CategoryName,
			ParentID: item.ParentID.toString(),
			IsDeleted: item.IsDeleted
		});

		this.loadImage(item.ID);

	}

	onDelete() {
		const item = this.selectedNode.data;
		let data = {
			ID: item.ID,
			IsDeleted: true,
		};

		this.modal.confirm({
			nzTitle: 'Thông báo',
			nzContent: `<b style="color: red;">Bạn có chắc muốn chuyển trạng thái danh mục ${item.CategoryName} thành dừng hoạt động không?</b>`,
			nzOkText: 'Đồng ý',
			nzOkType: 'primary',
			nzOkDanger: true,
			nzOnOk: () => this.saveData(data),
			nzCancelText: 'Hủy',
			// nzOnCancel: () => alert('Cancel')
		});
	}

	saveData(data: any) {
		this.loading.set(true);

		this.categoryService.saveData(data).subscribe({
			next: (res) => {
				// console.log('res:', res);

				this.uploadFile(res.data.ID);
				this.loading.set(false);
				this.visibleModal.set(false);
				this.loadData();
				this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);
			},
			error: (err) => {
				this.loading.set(false);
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
	};

	handleOk(): void {
		if (this.validateForm.valid) {
			console.log('submit', this.validateForm.value);

			let data = {
				...this.validateForm.value,
				IsDeleted: !this.validateForm.value.IsDeleted
			};

			this.saveData(data);
		} else {
			Object.values(this.validateForm.controls).forEach(control => {
				if (control.invalid) {
					control.markAsDirty();
					control.updateValueAndValidity({ onlySelf: true });
				}
			});
		}


	}
	handleCancel(): void {
		this.visibleModal.set(false);
	}

	nodeSelect(event: any) {
		console.log('event.node.data:', event.node.data);
	}


	loadImage(categoryID: number) {
		// this.productFileList = [
		// 	{
		// 		uid: '-1',
		// 		name: 'yyy.png',
		// 		status: 'done',
		// 		url: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png',
		// 		thumbUrl: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png'
		// 	},
		// ]

		this.categoryFiles = [];
		// const urlImage = environment.host + 'api/shared/images';
		const urlImage = IMAGE_URL + '/category';

		this.categoryService.getByID(categoryID).subscribe({
			next: (res) => {
				// this.categoryFiles = res.data.map((item: any) => ({
				// 	uid: item.ID,
				// 	name: item.ImageName,
				// 	status: 'done',
				// 	url: urlImage + `/${item.CategoryCode}/${item.ImageName}`,
				// 	thumbUrl: urlImage + `/${item.CategoryCode}/${item.ImageName}`
				// }));

				const item = res.data;
				// console.log(item);
				if (item.ImageName) {
					this.categoryFiles = [
						{
							uid: item.ID,
							name: item.ImageName,
							status: 'done',
							url: urlImage + `/${item.CategoryCode}/${item.ImageName}`,
							thumbUrl: urlImage + `/${item.CategoryCode}/${item.ImageName}`
						}
					]
				}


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


	onRemoveFile = (file: NzUploadFile): boolean => {
		// this.productFileList = [...this.productFileList, file];

		// console.log("this.remove:", file);

		// this.productFileRemoves.push(
		// 	{
		// 		ID: file.uid,
		// 		IsDeleted: true
		// 	}
		// )
		return true; // không gọi nzAction
	};

	uploadFile(productID: number) {
		const files: File[] = this.categoryFiles
			.map(f => f.originFileObj as File)
			.filter(f => !!f);

		// let fileDeletes = this.productFileRemoves.join(',');

		// console.log('uploadFile files:', files);
		// console.log('fileDelete:', JSON.stringify(this.productFileRemoves));
		// console.log('paymentOrderID:', paymentOrderID);
		this.categoryService.uploadFile(files, productID).subscribe({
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

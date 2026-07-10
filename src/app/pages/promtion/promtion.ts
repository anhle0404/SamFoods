import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { Menubar } from 'primeng/menubar';
import { TableModule } from 'primeng/table';
import { PromtionService } from '../../services/promtion-service';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { MenuItem } from 'primeng/api';
import { ColumnTable } from '../../models/column-table';
import { NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../shared/common.config';
import { PromotionDetail } from './promotion-detail/promotion-detail';

@Component({
	selector: 'app-promtion',
	imports: [
		CommonModule,
		Menubar,

		NzIconModule,
		NzButtonModule,
		TableModule
	],
	templateUrl: './promtion.html',
	styleUrl: './promtion.css',
	standalone: true,
	providers: [
		PromtionService,
		NzModalService
	]
})
export class Promtion implements OnInit {

	private promotionService = inject(PromtionService);
	private modal = inject(NzModalService);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);

	menuBars: MenuItem[] = [];
	promotions: any[] = [];

	cols!: ColumnTable[];
	selectedItem: any = {};

	ngOnInit(): void {
		this.initMenuBar();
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

	initModal(data: any) {
		console.log('data:', data);
		const modalRef = this.modal.create({
			nzTitle: 'Chi tiết khuyến mại',
			nzContent: PromotionDetail,
			nzWidth: '70vh',
			nzStyle: { top: '20px' },
			nzBodyStyle: {
				height: '80vh',
				overflow: 'auto'
			},
			nzFooter: [
				{ label: 'Hủy', onClick: () => modalRef.close() },
				{ label: 'Lưu', type: 'primary', onClick: (c) => c?.handleOk() }
			],
			nzData: {
				promotion: data,
			},

		});
		modalRef.afterClose.subscribe(result => {
			if (result) {
				this.loadData();
			}

		});
	}

	loadData() {
		this.promotionService.getData().subscribe({
			next: (res) => {
				// console.log('loadData:', res.data);

				this.promotions = res.data;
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

		this.cols = [
			{ field: 'STT', header: 'STT' },
			{ field: 'PromotionCode', header: 'Mã khuyến mại' },
			{ field: 'PromotionName', header: 'Tên khuyến mại' },
			{ field: 'PromotionContent', header: 'Mô tả' },
			{ field: 'BannerImg', header: 'Ảnh' },
			{ field: 'DateStart', header: 'Từ ngày' },
			{ field: 'DateEnd', header: 'Đến ngày' },
		];
	}


	onDelete() {
		let data = {
			ID: this.selectedItem.ID,
			IsDeleted: true,
		};

		this.modal.confirm({
			nzTitle: 'Thông báo',
			nzContent: `<b style="color: red;">Bạn có chắc muốn xóa đơn bị ${this.selectedItem.UnitName} không?</b>`,
			nzOkText: 'Đồng ý',
			nzOkType: 'primary',
			nzOkDanger: true,
			nzOnOk: () => {
				this.promotionService.saveData(data).subscribe({
					next: (res) => {
						this.loadData();
						this.notification.success(NOTIFICATION_TITLE_MAP[res.status as RESPONSE_STATUS], res.message);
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
			},
			nzCancelText: 'Hủy',
			// nzOnCancel: () => alert('Cancel')
		});
	}
	onEdit() {
		const item = this.selectedItem;
		// console.log('this.selectedItem:', this.selectedItem);

		this.initModal(this.selectedItem);
	}
	onCreate() {
		this.initModal(null);
	}

}

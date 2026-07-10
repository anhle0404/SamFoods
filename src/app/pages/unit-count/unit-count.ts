import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input, OnInit, signal } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';

import { MenuItem } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { UnitCountDetail } from './unit-count-detail/unit-count-detail';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { UnitCountService } from '../../services/unit-count-service';
import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ColumnTable } from '../../models/column-table';
import { TableModule } from 'primeng/table';
import { NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../shared/common.config';

@Component({
	selector: 'app-unit-count',
	imports: [
		CommonModule,
		Menubar,

		NzIconModule,
		NzButtonModule,
		TableModule
	],
	templateUrl: './unit-count.html',
	styleUrl: './unit-count.css',
	standalone: true,
	providers: [
		UnitCountService,
		NzModalService
	]
})
export class UnitCount implements OnInit {
	private unitService = inject(UnitCountService);
	private modal = inject(NzModalService);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);

	menuBars: MenuItem[] = [];
	unitCounts: any[] = [];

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
			nzTitle: 'Chi tiết đơn vị tính',
			nzContent: UnitCountDetail,
			nzWidth: 700,
			nzFooter: [
				{ label: 'Hủy', onClick: () => modalRef.close() },
				{ label: 'Lưu', type: 'primary', onClick: (c) => c?.handleOk() }
			],
			nzData: {
				unitCount: data,
			},

		});
		modalRef.afterClose.subscribe(result => {
			if (result) {
				this.loadData();
			}

		});
	}

	loadData() {
		this.unitService.getData().subscribe({
			next: (res) => {
				// console.log('res:', res.data);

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

		this.cols = [
			{ field: 'UnitCode', header: 'Mã đơn vị' },
			{ field: 'UnitName', header: 'Tên đơn vị' }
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
				this.unitService.saveData(data).subscribe({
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

		this.initModal(this.selectedItem);
	}
	onCreate() {
		this.initModal(null);
	}
}

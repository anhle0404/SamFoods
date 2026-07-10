import { Component, inject, Input, OnInit } from '@angular/core';
import { UnitCountService } from '../../../services/unit-count-service';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonModule } from '@angular/common';
import { NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../../shared/common.config';

@Component({
	selector: 'app-unit-count-detail',
	imports: [
		CommonModule,

		NzIconModule,
		ReactiveFormsModule,
		NzFormModule,
		NzInputModule,
		NzInputNumberModule,
		NzButtonModule
	],
	templateUrl: './unit-count-detail.html',
	styleUrl: './unit-count-detail.css',
	standalone: true,
	providers: [UnitCountService]
})
export class UnitCountDetail implements OnInit {
	private unitService = inject(UnitCountService);
	private fb = inject(NonNullableFormBuilder);
	private modal = inject(NzModalRef<UnitCountDetail>);
	private notification = inject(NzNotificationService);

	@Input() unitCount: any = {};

	validateForm = this.fb.group({
		ID: [0],
		UnitCode: ['', Validators.required],
		UnitName: ['', Validators.required],
	});

	ngOnInit(): void {

		this.unitCount = this.modal.getConfig().nzData?.unitCount;
		// console.log('unitCount:', this.unitCount);
		if (this.unitCount) {
			this.validateForm.patchValue(this.unitCount);
		}
	}

	handleOk() {
		if (this.validateForm.valid) {
			this.saveData(this.validateForm.value);
		} else {
			Object.values(this.validateForm.controls).forEach(control => {
				if (control.invalid) {
					control.markAsDirty();
					control.updateValueAndValidity({ onlySelf: true });
				}
			});
		}
	}

	handleCancel() {
		this.modal.close(this.validateForm.value);
	}

	saveData(data: any) {
		this.unitService.saveData(data).subscribe({
			next: (res) => {
				// console.log('res:', res);
				// this.loading.set(false);
				// this.visibleModal.set(false);
				// this.loadData();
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
}

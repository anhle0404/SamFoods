import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { FormArray, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';
import { NzUploadFile, NzUploadModule } from 'ng-zorro-antd/upload';
import { PromtionService } from '../../../services/promtion-service';
import { NzModalRef } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { IMAGE_URL, NOTIFICATION_TITLE_MAP, NOTIFICATION_TYPE_MAP, RESPONSE_STATUS } from '../../../shared/common.config';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';

@Component({
	selector: 'app-promotion-detail',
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
		NzUploadModule,
		NzDatePickerModule
	],
	templateUrl: './promotion-detail.html',
	styleUrl: './promotion-detail.css',
	standalone: true,
	providers: [
		PromtionService,
	]
})
export class PromotionDetail {

	private promotionService = inject(PromtionService);
	private fb = inject(NonNullableFormBuilder);
	private modal = inject(NzModalRef<PromotionDetail>);
	private notification = inject(NzNotificationService);
	private cdr = inject(ChangeDetectorRef);

	@Input() promotion: any = {};

	validateForm = this.fb.group({
		ID: [0],
		STT: [1, Validators.required],
		PromotionCode: ['', Validators.required],
		PromotionName: [''],
		PromotionContent: ['', Validators.required],
		DateStart: [new Date()],
		DateEnd: [new Date(), Validators.required],
		BannerImg: [''],
	});
	disabledDate = (current: Date): boolean => {
		const start = this.validateForm.get('DateStart')?.value;
		return start
			? current.getTime() <= new Date(start).getTime()
			: false;
	};

	promotionFiles: NzUploadFile[] = [];

	dateFormat = 'dd/MM/yyyy HH:mm';

	ngOnInit(): void {
		this.promotion = this.modal.getConfig().nzData?.promotion;
		if (this.promotion) {
			this.validateForm.patchValue(this.promotion);
			this.loadImage(this.promotion.ID);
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
		this.promotionService.saveData(data).subscribe({
			next: (res) => {
				console.log('res.data:', res.data);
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

	uploadFile(promotionID: number) {
		const files: File[] = this.promotionFiles
			.map(f => f.originFileObj as File)
			.filter(f => !!f);

		// console.log('files:', files);
		// console.log('promotionID', promotionID);

		this.promotionService.uploadFile(files, promotionID).subscribe({
			next: (res) => {
				// console.log('res file:', res);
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

	onRemoveFile = (file: NzUploadFile): boolean => {
		return true; // không gọi nzAction
	};


	loadImage(id: number) {
		this.promotionFiles = [];
		const urlImage = IMAGE_URL + '/promotion';

		this.promotionService.getByID(id).subscribe({
			next: (res) => {
				const item = res.data;
				// console.log(item);
				if (item.BannerImg) {
					this.promotionFiles = [
						{
							uid: item.ID,
							name: item.BannerImg,
							status: 'done',
							url: urlImage + `/${item.PromotionCode}/${item.BannerImg}`,
							thumbUrl: urlImage + `/${item.PromotionCode}/${item.BannerImg}`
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
}

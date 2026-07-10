import { environment } from "../environments/environment";

export enum RESPONSE_STATUS {
	ERROR = 0,
	SUCCESS = 1,
	FORBIDDEN = 403
}

export const NOTIFICATION_TITLE_MAP: Record<RESPONSE_STATUS, string> = {
	[RESPONSE_STATUS.ERROR]: 'Lỗi',
	[RESPONSE_STATUS.SUCCESS]: 'Thành công',
	[RESPONSE_STATUS.FORBIDDEN]: 'Thông báo'
};

export const NOTIFICATION_TYPE_MAP: any = {
	1: 'success',
	403: 'warning',
	0: 'error'
};

export const FAVOURITE_KEY = 'favourite_products';
export const CART_PRODUCT_KEY = 'cart_products';
export const IMAGE_URL = environment.host + 'api/shared/images';
export const LOGO_URL = 'assets/image/logo.jpg';
export const SOCIALS = [
	{
		name: 'zalo',
		icon: 'assets/image/social/icons8-zalo-32.png',
		link: 'https://zalo.me/0966669001',
	},
	{
		name: 'facebook',
		icon: 'assets/image/social/icons8-facebook-32.png',
		link: 'https://www.facebook.com/NguyenVietHaiLong',
	},
	{
		name: 'messenger',
		icon: 'assets/image/social/icons8-messenger-32.png',
		link: 'https://m.me/NguyenVietHaiLong',
	},
	{
		name: 'phone',
		icon: 'assets/image/social/icons8-phone-32.png',
		link: 'tel:0384657756',
	},
]
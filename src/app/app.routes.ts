import { Routes } from '@angular/router';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { Welcome } from './pages/welcome/welcome';
import { Login } from './layouts/auth-layout/login/login';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ShoppingLayout } from './layouts/shopping-layout/shopping-layout';

export const routes: Routes = [
	// { path: '', pathMatch: 'full', redirectTo: '/welcome' },
	// {
	//   path: 'welcome',
	//   loadChildren: () => import('./pages/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES),
	// },


	{
		path: '',
		component: AuthLayout,
		children: [
			{ path: 'login', component: Login },
			// {path: '', redirectTo: 'login', pathMatch: 'full' },
		]
	},

	{
		path: '',
		component: ShoppingLayout,
		canActivate: [],
		children: [
			{ path: '', redirectTo: 'home', pathMatch: 'full' },
			{ path: 'home', loadChildren: () => import('./pages/shopping/shopping.routes').then((m) => m.SHOPPING_ROUTES) },
			{ path: 'detail', loadChildren: () => import('./pages/shopping/shopping-detail/shopping-detail.routes').then((m) => m.SHOPPINGDETAIL_ROUTES) },
			{ path: 'cart', loadChildren: () => import('./pages/shopping/shopping-cart/shopping-cart.routes').then((m) => m.SHOPPINGCART_ROUTES) },
		]
	},
	{
		path: 'admin',
		component: AdminLayout,
		// canActivate:
		children: [
			{
				path: 'welcome',
				loadChildren: () => import('./pages/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES),
			},

			{
				path: 'product',
				loadChildren: () => import('./pages/product/product.routes').then((m) => m.PRODUCT_ROUTES),
			},

			{
				path: 'category',
				loadChildren: () => import('./pages/category/category.routes').then((m) => m.CATEGORY_ROUTES),
			},

			{
				path: 'unit-count',
				loadChildren: () => import('./pages/unit-count/unit-count.routes').then((m) => m.UNITCOUNT_ROUTES),
			},

			{
				path: 'promotion',
				loadChildren: () => import('./pages/promtion/promotion.routes').then((m) => m.PROMTION_ROUTES),
			},
		]
	}
];

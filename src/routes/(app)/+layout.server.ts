import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.usuario) {
		redirect(302, '/login');
	}

	return {
		usuario: locals.usuario
	};
};

import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { listarUsuarios } from '$lib/server/usuarios/listar-usuarios';

export const load: PageServerLoad = async ({ parent }) => {
	const { usuario } = await parent();

	if (usuario.papel !== 'ADMIN') {
		redirect(302, '/dashboard');
	}

	const usuarios = await listarUsuarios();

	return { usuarios };
};

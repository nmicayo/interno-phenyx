import type { Handle } from '@sveltejs/kit';
import { extrairUsuarioAutenticado } from '$lib/server/autenticacao/servico-de-autenticacao';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.usuario = null;

	const token = event.cookies.get('phenyx_sessao');

	if (!token) {
		return resolve(event);
	}

	const usuario = await extrairUsuarioAutenticado(token);
	if (!usuario) {
		event.cookies.delete('phenyx_sessao', { path: '/' });
		return resolve(event);
	}

	event.locals.usuario = usuario;
	return resolve(event);
};

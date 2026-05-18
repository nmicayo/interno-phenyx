import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	autenticarUsuario,
	criarSessaoUsuario,
	encerrarSessao
} from '$lib/server/autenticacao/servico-de-autenticacao';
import * as v from 'valibot';

const loginSchema = v.object({
	email: v.pipe(v.string(), v.trim(), v.email()),
	senha: v.pipe(v.string(), v.minLength(1))
});

export const POST: RequestHandler = async ({ request, cookies }) => {
	let payload: unknown;

	try {
		payload = await request.json();
	} catch {
		return json({ mensagem: 'Corpo da requisicao invalido.' }, { status: 400 });
	}

	const resultado = v.safeParse(loginSchema, payload);

	if (!resultado.success) {
		return json({ mensagem: 'Dados de acesso invalidos.' }, { status: 400 });
	}

	const { email, senha } = resultado.output;
	const usuario = await autenticarUsuario(email, senha);

	if (!usuario) {
		return json({ mensagem: 'Credenciais inválidas.' }, { status: 401 });
	}
	const { token, expiresAt } = await criarSessaoUsuario(usuario.id);

	cookies.set('phenyx_sessao', token, {
		path: '/',
		httpOnly: true,
		sameSite: 'strict',
		expires: expiresAt,
		secure: process.env.NODE_ENV === 'production'
	});

	return json({ ok: true });
};

export const DELETE: RequestHandler = async ({ cookies }) => {
	const token = cookies.get('phenyx_sessao');
	if (token) {
		await encerrarSessao(token);
		cookies.delete('phenyx_sessao', { path: '/' });
	}
	return new Response(null, { status: 302, headers: { Location: '/login' } });
};

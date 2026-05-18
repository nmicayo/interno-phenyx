import { createHash, randomBytes } from 'crypto';
import type { NomePapel } from '@prisma/client';
import { Argon2id } from 'oslo/password';
import { prisma } from '$lib/server/prisma';

const duracaoSessaoMs = 7 * 24 * 60 * 60 * 1000;

export interface UsuarioAutenticado {
	id: string;
	nome: string;
	email: string;
	papel: NomePapel;
}

const sessaoCompletaInclude = {
	usuario: {
		include: {
			papel: true
		}
	}
} as const;

const gerarHashTokenSessao = (token: string) => createHash('sha256').update(token).digest('hex');

const mapearUsuarioAutenticado = (sessao: {
	usuario: {
		id: string;
		nome: string;
		email: string;
		papel: { nome: NomePapel };
	};
}) => ({
	id: sessao.usuario.id,
	nome: sessao.usuario.nome,
	email: sessao.usuario.email,
	papel: sessao.usuario.papel.nome
});

export const autenticarUsuario = async (email: string, senha: string) => {
	const usuario = await prisma.usuario.findUnique({
		where: { email: email.toLowerCase().trim() }
	});

	if (!usuario || !usuario.ativo) {
		return null;
	}

	const senhaValida = await new Argon2id().verify(usuario.senhaHash, senha);
	if (!senhaValida) {
		return null;
	}

	return usuario;
};

export const criarSessaoUsuario = async (usuarioId: string) => {
	const token = randomBytes(32).toString('hex');
	const tokenHash = gerarHashTokenSessao(token);
	const expiresAt = new Date(Date.now() + duracaoSessaoMs);

	await prisma.sessao.create({
		data: { token: tokenHash, usuarioId, expiresAt }
	});

	return { token, expiresAt };
};

export const resolverSessaoAtual = async (token: string) => {
	const tokenHash = gerarHashTokenSessao(token);
	const sessao = await prisma.sessao.findUnique({
		where: { token: tokenHash },
		include: sessaoCompletaInclude
	});

	if (!sessao) {
		return null;
	}

	if (sessao.expiresAt >= new Date() && sessao.usuario.ativo) {
		return sessao;
	}

	await prisma.sessao.deleteMany({ where: { token: tokenHash } });
	return null;
};

export const encerrarSessao = async (token: string) => {
	await prisma.sessao.deleteMany({ where: { token: gerarHashTokenSessao(token) } });
};

export const extrairUsuarioAutenticado = async (token: string) => {
	const sessao = await resolverSessaoAtual(token);

	if (!sessao) {
		return null;
	}

	return mapearUsuarioAutenticado(sessao);
};

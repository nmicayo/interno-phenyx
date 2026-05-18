import { prisma } from '$lib/server/prisma';

export const listarUsuarios = async () =>
	prisma.usuario.findMany({
		orderBy: { criadoEm: 'desc' },
		select: {
			id: true,
			nome: true,
			email: true,
			ativo: true,
			criadoEm: true,
			papel: { select: { nome: true } }
		}
	});

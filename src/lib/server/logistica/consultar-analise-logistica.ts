import { buscarClientes } from '$lib/server/ssw-api';

export const consultarAnaliseLogistica = async () => ({
	clientes: await buscarClientes()
});

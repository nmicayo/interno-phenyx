import type { PageServerLoad } from './$types';
import { consultarAnaliseLogistica } from '$lib/server/logistica/consultar-analise-logistica';

export const load: PageServerLoad = () => consultarAnaliseLogistica();

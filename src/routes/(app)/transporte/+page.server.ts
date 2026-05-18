import type { PageServerLoad } from './$types';
import { consultarAnaliseTransporte } from '$lib/server/transporte/consultar-analise-transporte';

export const load: PageServerLoad = () => consultarAnaliseTransporte();

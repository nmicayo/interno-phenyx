import type { PageServerLoad } from './$types';
import { consultarIndicadoresDashboard } from '$lib/server/dashboard/consultar-indicadores-dashboard';

export const load: PageServerLoad = () => consultarIndicadoresDashboard();

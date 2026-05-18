import { normalizarNomeCliente } from '$lib/logistica/normalizar-nome-cliente';
import { buscarCaixa, buscarClientes } from '$lib/server/ssw-api';

export const consultarIndicadoresDashboard = async () => {
	const [clientes, caixa] = await Promise.all([buscarClientes(), buscarCaixa()]);

	const totalFrete = clientes.reduce((soma, registro) => soma + registro.valorFrete, 0);
	const totalMercadoria = clientes.reduce((soma, registro) => soma + registro.valorMercadoria, 0);
	const totalPesoReal = clientes.reduce((soma, registro) => soma + registro.pesoReal, 0);
	const totalCTRCs = clientes.reduce((soma, registro) => soma + registro.qtdeCTRC, 0);
	const totalVolumes = clientes.reduce((soma, registro) => soma + registro.qtdeVolume, 0);
	const totalContasPagar = caixa.reduce((soma, registro) => soma + registro.valorParcela, 0);
	const totalClientesAtivos = new Set(clientes.map((registro) => registro.cnpj)).size;
	const faturamentoKg = totalPesoReal > 0 ? totalFrete / totalPesoReal : 0;
	const pctSobreMercadoria = totalMercadoria > 0 ? (totalFrete / totalMercadoria) * 100 : 0;
	const totalDespesas = totalContasPagar;

	const receitaAgrupadaPorCliente = new Map<string, number>();
	for (const registro of clientes) {
		const cliente = normalizarNomeCliente(registro.cliente);
		receitaAgrupadaPorCliente.set(
			cliente,
			(receitaAgrupadaPorCliente.get(cliente) ?? 0) + registro.valorFrete
		);
	}

	const gruposOrdenados = [...receitaAgrupadaPorCliente.entries()].sort(([, a], [, b]) => b - a);
	const receitaPorCliente = gruposOrdenados.slice(0, 5).map(([label, value]) => ({ label, value }));

	const despesasPorEvento = Object.entries(
		caixa.reduce<Record<string, number>>((acumulado, lancamento) => {
			const evento = lancamento.evento || 'Sem Evento';
			acumulado[evento] = (acumulado[evento] ?? 0) + lancamento.valorParcela;
			return acumulado;
		}, {})
	)
		.sort(([, a], [, b]) => b - a)
		.slice(0, 6)
		.map(([label, value]) => ({ label, value }));

	const top1Pct = totalFrete > 0 ? ((gruposOrdenados[0]?.[1] ?? 0) / totalFrete) * 100 : 0;
	const top3Pct =
		totalFrete > 0
			? (gruposOrdenados.slice(0, 3).reduce((soma, [, valor]) => soma + valor, 0) / totalFrete) *
				100
			: 0;

	return {
		totalFrete,
		totalMercadoria,
		totalPesoReal,
		totalCTRCs,
		totalVolumes,
		totalContasPagar,
		totalClientesAtivos,
		totalDespesas,
		faturamentoKg,
		pctSobreMercadoria,
		receitaPorCliente,
		despesasPorEvento,
		top1Pct,
		top3Pct,
		clientes,
		caixa
	};
};

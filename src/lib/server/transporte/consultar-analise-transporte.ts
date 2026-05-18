import { buscarCaixa } from '$lib/server/ssw-api';

const parseDataBr = (data: string) => {
	const [dia, mes, ano] = data.split('/');
	return new Date(Number(ano), Number(mes) - 1, Number(dia)).getTime();
};

export const consultarAnaliseTransporte = async () => {
	const lancamentos = await buscarCaixa();
	const totalDespesas = lancamentos.reduce((soma, lancamento) => soma + lancamento.valorParcela, 0);

	const porFornecedor = Object.entries(
		lancamentos.reduce<Record<string, number>>((acumulado, lancamento) => {
			const fornecedor = lancamento.fornecedor || 'Sem Fornecedor';
			acumulado[fornecedor] = (acumulado[fornecedor] ?? 0) + lancamento.valorParcela;
			return acumulado;
		}, {})
	)
		.sort(([, a], [, b]) => b - a)
		.slice(0, 10)
		.map(([label, value]) => ({ label, value }));

	const porEvento = Object.entries(
		lancamentos.reduce<Record<string, number>>((acumulado, lancamento) => {
			const evento = lancamento.evento || 'Sem Evento';
			acumulado[evento] = (acumulado[evento] ?? 0) + lancamento.valorParcela;
			return acumulado;
		}, {})
	)
		.sort(([, a], [, b]) => b - a)
		.slice(0, 8)
		.map(([label, value]) => ({ label, value }));

	const porDia = Object.entries(
		lancamentos.reduce<Record<string, number>>((acumulado, lancamento) => {
			const data = lancamento.dataVencimento || lancamento.dataPagamento;
			if (!data) {
				return acumulado;
			}

			acumulado[data] = (acumulado[data] ?? 0) + lancamento.valorParcela;
			return acumulado;
		}, {})
	)
		.sort(([a], [b]) => parseDataBr(a) - parseDataBr(b))
		.map(([label, value]) => ({ label, value }));

	return {
		lancamentos,
		totalDespesas,
		porFornecedor,
		porEvento,
		porDia
	};
};

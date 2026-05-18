<script lang="ts">
	import DashboardConteudo from './dashboard-conteudo.svelte';
	import { normalizarNomeCliente } from '$lib/logistica/normalizar-nome-cliente';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

	const brlMil = (v: number) => {
		if (v >= 1_000_000)
			return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mi`;
		return `R$ ${(v / 1_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mil`;
	};

	const pct = (v: number) =>
		v.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + '%';
	const kg = (v: number) => {
		if (v >= 1_000)
			return `${(v / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} Mil kg`;
		return `${v.toLocaleString('pt-BR')} kg`;
	};

	// ── Seleções dos gráficos ─────────────────────────────────────────────────────
	let selCliente = $state('');
	let selEvento = $state('');

	const temFiltro = $derived(Boolean(selCliente || selEvento));

	function limparTudo() {
		selCliente = '';
		selEvento = '';
	}

	// ── Receita filtrada pelo cliente selecionado ─────────────────────────────────
	const clientesFiltrados = $derived(
		selCliente
			? data.clientes.filter((r) => normalizarNomeCliente(r.cliente) === selCliente)
			: data.clientes
	);

	const totalFrete = $derived(clientesFiltrados.reduce((s, r) => s + r.valorFrete, 0));
	const totalMercadoria = $derived(clientesFiltrados.reduce((s, r) => s + r.valorMercadoria, 0));
	const totalPesoReal = $derived(clientesFiltrados.reduce((s, r) => s + r.pesoReal, 0));
	const faturamentoKg = $derived(totalPesoReal > 0 ? totalFrete / totalPesoReal : 0);
	const pctSobreMercadoria = $derived(
		totalMercadoria > 0 ? (totalFrete / totalMercadoria) * 100 : 0
	);

	// Concentração recalculada sobre o subconjunto
	const porCliente = $derived(
		Object.entries(
			clientesFiltrados.reduce<Record<string, number>>((acumulado, registro) => {
				const cliente = normalizarNomeCliente(registro.cliente);
				acumulado[cliente] = (acumulado[cliente] ?? 0) + registro.valorFrete;
				return acumulado;
			}, {})
		).sort(([, a], [, b]) => b - a)
	);
	const top1Pct = $derived(() => {
		const sorted = porCliente;
		const tot = sorted.reduce((soma, [, valor]) => soma + valor, 0);
		return tot > 0 ? ((sorted[0]?.[1] ?? 0) / tot) * 100 : 0;
	});
	const top3Pct = $derived(() => {
		const sorted = porCliente;
		const tot = sorted.reduce((soma, [, valor]) => soma + valor, 0);
		return tot > 0
			? (sorted.slice(0, 3).reduce((soma, [, valor]) => soma + valor, 0) / tot) * 100
			: 0;
	});

	// Itens do gráfico de receita (sempre top 5 do conjunto completo, com seleção visual)
	const receitaItems = $derived(
		data.receitaPorCliente.map((i) => ({ ...i, formatted: brl(i.value) }))
	);

	// ── Despesas filtradas pelo evento selecionado ────────────────────────────────
	const caixaFiltrado = $derived(
		selEvento ? data.caixa.filter((l) => (l.evento || 'Sem Evento') === selEvento) : data.caixa
	);

	const totalDespesas = $derived(caixaFiltrado.reduce((s, l) => s + l.valorParcela, 0));

	// Itens do gráfico de despesas (sempre top 6 do conjunto completo, com seleção visual)
	const despesasItems = $derived(
		data.despesasPorEvento.map((i) => ({ ...i, formatted: brl(i.value) }))
	);
</script>

<DashboardConteudo
	bind:selCliente
	bind:selEvento
	{temFiltro}
	{limparTudo}
	{brlMil}
	{pct}
	{kg}
	{totalFrete}
	{totalDespesas}
	{faturamentoKg}
	{pctSobreMercadoria}
	{totalMercadoria}
	{totalPesoReal}
	top1Pct={top1Pct()}
	top3Pct={top3Pct()}
	{receitaItems}
	{despesasItems}
/>

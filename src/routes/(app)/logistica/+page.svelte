<script lang="ts">
	import LogisticaAnalisePainel from './logistica-analise-painel.svelte';
	import LogisticaTabelaClientes from './logistica-tabela-clientes.svelte';
	import { normalizarNomeCliente } from '$lib/logistica/normalizar-nome-cliente';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
	const num = (v: number) => v.toLocaleString('pt-BR');
	const brlMil = (v: number) => {
		if (v >= 1_000_000)
			return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mi`;
		return `R$ ${(v / 1_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mil`;
	};
	const kg = (v: number) =>
		v >= 1_000
			? `${(v / 1_000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} Mil`
			: v.toLocaleString('pt-BR');

	// ── Opções dinâmicas dos dropdowns ───────────────────────────────────────────
	const optsABC = $derived(
		[...new Set(data.clientes.map((r) => r.clienteABC).filter(Boolean))].sort()
	);

	// ── Filtros de texto/dropdown ─────────────────────────────────────────────────
	let busca = $state('');
	let fABC = $state('');

	// ── Seleções dos gráficos (cross-filter) ──────────────────────────────────────
	let selCliente = $state('');
	let selUnid = $state('');
	let selUF = $state('');
	let selVendedor = $state('');

	const temFiltro = $derived(
		Boolean(busca.trim() || fABC || selCliente || selUnid || selUF || selVendedor)
	);

	function limparTudo() {
		busca = '';
		fABC = '';
		selCliente = '';
		selUnid = '';
		selUF = '';
		selVendedor = '';
	}

	type ClienteRow = (typeof data.clientes)[0];

	function aplicarFiltros(
		arr: ClienteRow[],
		opts: { cliente?: string; unid?: string; uf?: string; vendedor?: string }
	) {
		return arr.filter((r) => {
			if (opts.cliente && normalizarNomeCliente(r.cliente) !== opts.cliente) return false;
			if (opts.unid && r.unidOrigem !== opts.unid) return false;
			if (opts.uf && r.ufCliente !== opts.uf) return false;
			if (opts.vendedor && r.vendedor !== opts.vendedor) return false;
			return true;
		});
	}

	function agruparCliente(arr: ClienteRow[], top: number) {
		return Object.entries(
			arr.reduce<Record<string, number>>((acumulado, registro) => {
				const cliente = normalizarNomeCliente(registro.cliente);
				acumulado[cliente] = (acumulado[cliente] ?? 0) + registro.valorFrete;
				return acumulado;
			}, {})
		)
			.sort(([, a], [, b]) => b - a)
			.slice(0, top)
			.map(([label, value]) => ({ label, value, formatted: brl(value) }));
	}

	function agrupar(arr: ClienteRow[], key: 'unidOrigem' | 'ufCliente' | 'vendedor', top: number) {
		return Object.entries(
			arr.reduce<Record<string, number>>((acc, r) => {
				const k = r[key] || '(sem)';
				acc[k] = (acc[k] ?? 0) + r.valorFrete;
				return acc;
			}, {})
		)
			.sort(([, a], [, b]) => b - a)
			.slice(0, top)
			.map(([label, value]) => ({ label, value, formatted: brl(value) }));
	}

	// ── Base: texto + ABC ─────────────────────────────────────────────────────────
	const base = $derived(
		data.clientes.filter((r) => {
			if (fABC && r.clienteABC !== fABC) return false;
			if (busca.trim().length >= 2) {
				const q = busca.toLowerCase();
				if (
					!r.cliente.toLowerCase().includes(q) &&
					!r.cnpj.includes(busca) &&
					!r.cidadeCliente.toLowerCase().includes(q) &&
					!r.vendedor.toLowerCase().includes(q)
				)
					return false;
			}
			return true;
		})
	);

	// ── Dados de cada gráfico: filtrados por TODAS as outras seleções ─────────────
	const dadosCliente = $derived(
		aplicarFiltros(base, { unid: selUnid, uf: selUF, vendedor: selVendedor })
	);
	const dadosUnid = $derived(
		aplicarFiltros(base, { cliente: selCliente, uf: selUF, vendedor: selVendedor })
	);
	const dadosUF = $derived(
		aplicarFiltros(base, { cliente: selCliente, unid: selUnid, vendedor: selVendedor })
	);
	const dadosVendedor = $derived(
		aplicarFiltros(base, { cliente: selCliente, unid: selUnid, uf: selUF })
	);

	const clienteItems = $derived(agruparCliente(dadosCliente, 10));
	const unidItems = $derived(agrupar(dadosUnid, 'unidOrigem', 8));
	const ufItems = $derived(agrupar(dadosUF, 'ufCliente', 10));
	const vendedorItems = $derived(agrupar(dadosVendedor, 'vendedor', 8));

	// ── Tabela: todas as seleções aplicadas ───────────────────────────────────────
	const clientes = $derived(
		aplicarFiltros(base, {
			cliente: selCliente,
			unid: selUnid,
			uf: selUF,
			vendedor: selVendedor
		})
	);

	// ── KPIs recalculados ─────────────────────────────────────────────────────────
	const totalFrete = $derived(clientes.reduce((s, r) => s + r.valorFrete, 0));
	const totalMercadoria = $derived(clientes.reduce((s, r) => s + r.valorMercadoria, 0));
	const totalPesoReal = $derived(clientes.reduce((s, r) => s + r.pesoReal, 0));
	const totalCTRCs = $derived(clientes.reduce((s, r) => s + r.qtdeCTRC, 0));
	const totalVolumes = $derived(clientes.reduce((s, r) => s + r.qtdeVolume, 0));
	const faturamentoKg = $derived(totalPesoReal > 0 ? totalFrete / totalPesoReal : 0);
	const pctMercadoria = $derived(totalMercadoria > 0 ? (totalFrete / totalMercadoria) * 100 : 0);

	// ── Concentração (sobre os itens do gráfico de cliente) ───────────────────────
	const top1Pct = $derived(() => {
		const tot = clienteItems.reduce((s, i) => s + i.value, 0);
		return tot > 0 ? ((clienteItems[0]?.value ?? 0) / tot) * 100 : 0;
	});
	const top3Pct = $derived(() => {
		const tot = clienteItems.reduce((s, i) => s + i.value, 0);
		return tot > 0 ? (clienteItems.slice(0, 3).reduce((s, i) => s + i.value, 0) / tot) * 100 : 0;
	});

	const abcColor: Record<string, 'default' | 'secondary' | 'outline'> = {
		A: 'default',
		B: 'secondary',
		C: 'outline'
	};
</script>

<div class="flex flex-col gap-4">
	<LogisticaAnalisePainel
		bind:selCliente
		bind:selUnid
		bind:selUF
		bind:selVendedor
		bind:fABC
		{temFiltro}
		{limparTudo}
		{brlMil}
		{kg}
		{totalFrete}
		{pctMercadoria}
		{totalPesoReal}
		{totalMercadoria}
		{faturamentoKg}
		top1Pct={top1Pct()}
		top3Pct={top3Pct()}
		{clienteItems}
		{unidItems}
		{ufItems}
		{vendedorItems}
		dadosClienteCount={dadosCliente.length}
		dadosUnidCount={dadosUnid.length}
		dadosUFCount={dadosUF.length}
		dadosVendedorCount={dadosVendedor.length}
	/>

	<LogisticaTabelaClientes
		bind:busca
		bind:fABC
		{clientes}
		totalClientesOrigem={data.clientes.length}
		{totalCTRCs}
		{totalVolumes}
		{totalMercadoria}
		{totalPesoReal}
		{totalFrete}
		{optsABC}
		{temFiltro}
		{limparTudo}
		{num}
		{brl}
		{abcColor}
	/>
</div>

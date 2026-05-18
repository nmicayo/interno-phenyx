<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import BarChart from '$lib/components/bar-chart.svelte';
	import XIcon from '@tabler/icons-svelte/icons/x';

	type ChartItem = {
		label: string;
		value: number;
		formatted: string;
	};

	let {
		totalFrete,
		pctMercadoria,
		totalPesoReal,
		totalMercadoria,
		faturamentoKg,
		top1Pct,
		top3Pct,
		clienteItems,
		unidItems,
		ufItems,
		vendedorItems,
		dadosClienteCount,
		dadosUnidCount,
		dadosUFCount,
		dadosVendedorCount,
		selCliente = $bindable(),
		selUnid = $bindable(),
		selUF = $bindable(),
		selVendedor = $bindable(),
		fABC = $bindable(),
		temFiltro,
		limparTudo,
		brlMil,
		kg
	}: {
		totalFrete: number;
		pctMercadoria: number;
		totalPesoReal: number;
		totalMercadoria: number;
		faturamentoKg: number;
		top1Pct: number;
		top3Pct: number;
		clienteItems: ChartItem[];
		unidItems: ChartItem[];
		ufItems: ChartItem[];
		vendedorItems: ChartItem[];
		dadosClienteCount: number;
		dadosUnidCount: number;
		dadosUFCount: number;
		dadosVendedorCount: number;
		selCliente: string;
		selUnid: string;
		selUF: string;
		selVendedor: string;
		fABC: string;
		temFiltro: boolean;
		limparTudo: () => void;
		brlMil: (valor: number) => string;
		kg: (valor: number) => string;
	} = $props();
</script>

<div class="flex flex-col gap-4">
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
		<Card.Root>
			<Card.Header class="pb-1"
				><Card.Description>Receita Acumulada no Mês</Card.Description></Card.Header
			>
			<Card.Content><p class="text-2xl font-bold">{brlMil(totalFrete)}</p></Card.Content>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1"><Card.Description>% sobre Mercadoria</Card.Description></Card.Header
			>
			<Card.Content>
				<p class="text-2xl font-bold">
					{pctMercadoria.toLocaleString('pt-BR', {
						minimumFractionDigits: 3,
						maximumFractionDigits: 3
					})}%
				</p>
			</Card.Content>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1"
				><Card.Description>Peso Mercadoria (kg)</Card.Description></Card.Header
			>
			<Card.Content><p class="text-2xl font-bold">{kg(totalPesoReal)} kg</p></Card.Content>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1"><Card.Description>Valor Mercadoria</Card.Description></Card.Header>
			<Card.Content><p class="text-2xl font-bold">{brlMil(totalMercadoria)}</p></Card.Content>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1"><Card.Description>Faturamento / kg</Card.Description></Card.Header>
			<Card.Content>
				<p class="text-2xl font-bold">
					R$ {faturamentoKg.toLocaleString('pt-BR', {
						minimumFractionDigits: 2,
						maximumFractionDigits: 2
					})}
				</p>
			</Card.Content>
		</Card.Root>
	</div>

	{#if temFiltro}
		<div
			class="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm"
		>
			<span class="font-medium text-orange-500">Filtros ativos</span>
			<span class="text-muted-foreground">—</span>
			{#if selCliente}<Badge variant="outline" class="gap-1"
					>Cliente: {selCliente} <button onclick={() => (selCliente = '')}>×</button></Badge
				>{/if}
			{#if selUnid}<Badge variant="outline" class="gap-1"
					>Unidade: {selUnid} <button onclick={() => (selUnid = '')}>×</button></Badge
				>{/if}
			{#if selUF}<Badge variant="outline" class="gap-1"
					>UF: {selUF} <button onclick={() => (selUF = '')}>×</button></Badge
				>{/if}
			{#if selVendedor}<Badge variant="outline" class="gap-1"
					>Vendedor: {selVendedor} <button onclick={() => (selVendedor = '')}>×</button></Badge
				>{/if}
			{#if fABC}<Badge variant="outline" class="gap-1"
					>Curva {fABC} <button onclick={() => (fABC = '')}>×</button></Badge
				>{/if}
			<Button variant="ghost" size="sm" class="ml-auto h-7 gap-1 px-2" onclick={limparTudo}>
				<XIcon class="size-3" /> Limpar tudo
			</Button>
		</div>
	{/if}

	<div class="grid gap-4 lg:grid-cols-2">
		<Card.Root class={selCliente ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Receita por Cliente</Card.Title>
				<Card.Description class="text-xs"
					>{dadosClienteCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={clienteItems}
					color="orange"
					labelWidth="w-44"
					bind:selected={selCliente}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selUnid ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Receita por Unidade Expedidora</Card.Title>
				<Card.Description class="text-xs"
					>{dadosUnidCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={unidItems}
					color="orange"
					labelWidth="w-36"
					bind:selected={selUnid}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selUF ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Receita por UF do Cliente</Card.Title>
				<Card.Description class="text-xs"
					>{dadosUFCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={ufItems}
					color="orange"
					labelWidth="w-16"
					bind:selected={selUF}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selVendedor ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Receita por Vendedor</Card.Title>
				<Card.Description class="text-xs"
					>{dadosVendedorCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={vendedorItems}
					color="orange"
					labelWidth="w-36"
					bind:selected={selVendedor}
				/></Card.Content
			>
		</Card.Root>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<Card.Root>
			<Card.Header
				><Card.Title class="text-sm">Concentração — Top 1 Cliente</Card.Title></Card.Header
			>
			<Card.Content class="pt-2 text-center">
				<p class="text-4xl font-bold text-orange-500">{top1Pct.toFixed(0)}%</p>
				<p class="text-muted-foreground mt-1 text-xs">do faturamento filtrado</p>
			</Card.Content>
		</Card.Root>
		<Card.Root>
			<Card.Header
				><Card.Title class="text-sm">Concentração — Top 3 Clientes</Card.Title></Card.Header
			>
			<Card.Content class="pt-2 text-center">
				<p class="text-4xl font-bold text-orange-500">{top3Pct.toFixed(0)}%</p>
				<p class="text-muted-foreground mt-1 text-xs">do faturamento filtrado</p>
			</Card.Content>
		</Card.Root>
	</div>
</div>

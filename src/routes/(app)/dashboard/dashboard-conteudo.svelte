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
		totalDespesas,
		faturamentoKg,
		pctSobreMercadoria,
		totalMercadoria,
		totalPesoReal,
		top1Pct,
		top3Pct,
		receitaItems,
		despesasItems,
		selCliente = $bindable(),
		selEvento = $bindable(),
		temFiltro,
		limparTudo,
		brlMil,
		pct,
		kg
	}: {
		totalFrete: number;
		totalDespesas: number;
		faturamentoKg: number;
		pctSobreMercadoria: number;
		totalMercadoria: number;
		totalPesoReal: number;
		top1Pct: number;
		top3Pct: number;
		receitaItems: ChartItem[];
		despesasItems: ChartItem[];
		selCliente: string;
		selEvento: string;
		temFiltro: boolean;
		limparTudo: () => void;
		brlMil: (valor: number) => string;
		pct: (valor: number) => string;
		kg: (valor: number) => string;
	} = $props();
</script>

<div class="flex flex-col gap-6">
	{#if temFiltro}
		<div
			class="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm"
		>
			<span class="font-medium text-orange-500">Filtro ativo</span>
			<span class="text-muted-foreground">-</span>
			{#if selCliente}<Badge variant="outline" class="gap-1"
					>Cliente: {selCliente} <button onclick={() => (selCliente = '')}>x</button></Badge
				>{/if}
			{#if selEvento}<Badge variant="outline" class="gap-1"
					>Evento: {selEvento} <button onclick={() => (selEvento = '')}>x</button></Badge
				>{/if}
			<Button variant="ghost" size="sm" class="ml-auto h-7 gap-1 px-2" onclick={limparTudo}>
				<XIcon class="size-3" /> Limpar
			</Button>
		</div>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Receita Acumulada no Mes (R$)</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-3xl font-bold tracking-tight">{brlMil(totalFrete)}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Despesas Previstas do Mes (R$)</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-destructive text-3xl font-bold tracking-tight">{brlMil(totalDespesas)}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Faturamento por kg Transportado (R$/kg)</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-3xl font-bold tracking-tight">
					R$ {faturamentoKg.toLocaleString('pt-BR', {
						minimumFractionDigits: 2,
						maximumFractionDigits: 2
					})}
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>% do Frete sobre o Valor da Mercadoria</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-3xl font-bold tracking-tight">{pct(pctSobreMercadoria)}</p>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="grid gap-4 lg:grid-cols-2">
		<Card.Root class={selCliente ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header>
				<Card.Title class="text-sm">Receita por Cliente (R$) - Top 5</Card.Title>
				<Card.Description class="text-xs"
					>clique para filtrar os indicadores de receita</Card.Description
				>
			</Card.Header>
			<Card.Content>
				<BarChart
					items={receitaItems}
					color="orange"
					labelWidth="w-44"
					bind:selected={selCliente}
				/>
			</Card.Content>
		</Card.Root>

		<Card.Root class={selEvento ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header>
				<Card.Title class="text-sm">Despesas por Tipo de Evento (R$)</Card.Title>
				<Card.Description class="text-xs">clique para filtrar o total de despesas</Card.Description>
			</Card.Header>
			<Card.Content>
				<BarChart
					items={despesasItems}
					color="orange"
					labelWidth="w-44"
					bind:selected={selEvento}
				/>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Valor de Mercadoria Transportado (R$)</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-2xl font-bold">{brlMil(totalMercadoria)}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Peso Mercadoria Transportado (kg)</Card.Description>
			</Card.Header>
			<Card.Content>
				<p class="text-2xl font-bold">{kg(totalPesoReal)}</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-1">
				<Card.Description>Indicador Concentracao Receita</Card.Description>
			</Card.Header>
			<Card.Content class="flex flex-col gap-1">
				<p class="text-sm font-medium">
					Top 1 Cliente = <span class="font-bold text-orange-500">{top1Pct.toFixed(0)}%</span>
				</p>
				<p class="text-sm font-medium">
					Top 3 Clientes = <span class="font-bold text-orange-500">{top3Pct.toFixed(0)}%</span>
				</p>
			</Card.Content>
		</Card.Root>
	</div>
</div>

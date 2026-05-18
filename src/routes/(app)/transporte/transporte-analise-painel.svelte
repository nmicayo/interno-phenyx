<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import BarChart from '$lib/components/bar-chart.svelte';
	import LineChart from '$lib/components/line-chart.svelte';
	import XIcon from '@tabler/icons-svelte/icons/x';

	type ChartItem = {
		label: string;
		value: number;
		formatted: string;
	};

	let {
		totalDespesas,
		totalPago,
		totalPendente,
		dadosFornecedorCount,
		dadosEventoCount,
		dadosUnidCount,
		dadosDiaCount,
		fornecedorItems,
		eventoItems,
		unidItems,
		diaItems,
		selFornecedor = $bindable(),
		selEvento = $bindable(),
		selDia = $bindable(),
		selUnid = $bindable(),
		fStatus = $bindable(),
		temFiltro,
		statusLabel,
		limparTudo,
		brlMil
	}: {
		totalDespesas: number;
		totalPago: number;
		totalPendente: number;
		dadosFornecedorCount: number;
		dadosEventoCount: number;
		dadosUnidCount: number;
		dadosDiaCount: number;
		fornecedorItems: ChartItem[];
		eventoItems: ChartItem[];
		unidItems: ChartItem[];
		diaItems: ChartItem[];
		selFornecedor: string;
		selEvento: string;
		selDia: string;
		selUnid: string;
		fStatus: string;
		temFiltro: boolean;
		statusLabel: Record<string, string>;
		limparTudo: () => void;
		brlMil: (valor: number) => string;
	} = $props();
</script>

<div class="flex flex-col gap-4">
	<div class="grid gap-4 sm:grid-cols-3">
		<Card.Root>
			<Card.Header class="pb-1 text-center"
				><Card.Description class="text-base">Total a Pagar</Card.Description></Card.Header
			>
			<Card.Content class="text-center"
				><p class="text-destructive text-3xl font-bold">{brlMil(totalDespesas)}</p></Card.Content
			>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1 text-center"
				><Card.Description>Já Pago / Conciliado</Card.Description></Card.Header
			>
			<Card.Content class="text-center"
				><p class="text-muted-foreground text-3xl font-bold">{brlMil(totalPago)}</p></Card.Content
			>
		</Card.Root>
		<Card.Root>
			<Card.Header class="pb-1 text-center"
				><Card.Description>Pendente / Vencido</Card.Description></Card.Header
			>
			<Card.Content class="text-center"
				><p class="text-3xl font-bold text-amber-500">{brlMil(totalPendente)}</p></Card.Content
			>
		</Card.Root>
	</div>

	{#if temFiltro}
		<div
			class="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm"
		>
			<span class="font-medium text-orange-500">Filtros ativos</span>
			<span class="text-muted-foreground">—</span>
			{#if selFornecedor}<Badge variant="outline" class="gap-1"
					>Fornecedor: {selFornecedor}
					<button onclick={() => (selFornecedor = '')}>×</button></Badge
				>{/if}
			{#if selEvento}<Badge variant="outline" class="gap-1"
					>Evento: {selEvento} <button onclick={() => (selEvento = '')}>×</button></Badge
				>{/if}
			{#if selDia}<Badge variant="outline" class="gap-1"
					>Dia: {selDia} <button onclick={() => (selDia = '')}>×</button></Badge
				>{/if}
			{#if selUnid}<Badge variant="outline" class="gap-1"
					>Unidade: {selUnid} <button onclick={() => (selUnid = '')}>×</button></Badge
				>{/if}
			{#if fStatus}<Badge variant="outline" class="gap-1"
					>Status: {statusLabel[fStatus]} <button onclick={() => (fStatus = '')}>×</button></Badge
				>{/if}
			<Button variant="ghost" size="sm" class="ml-auto h-7 gap-1 px-2" onclick={limparTudo}>
				<XIcon class="size-3" /> Limpar tudo
			</Button>
		</div>
	{/if}

	<div class="grid gap-4 lg:grid-cols-2">
		<Card.Root class={selFornecedor ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Despesas por Fornecedor</Card.Title>
				<Card.Description class="text-xs"
					>{dadosFornecedorCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={fornecedorItems}
					color="orange"
					labelWidth="w-44"
					bind:selected={selFornecedor}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selEvento ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Despesas por Evento</Card.Title>
				<Card.Description class="text-xs"
					>{dadosEventoCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={eventoItems}
					color="orange"
					labelWidth="w-44"
					bind:selected={selEvento}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selUnid ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Despesas por Unidade Pagadora</Card.Title>
				<Card.Description class="text-xs"
					>{dadosUnidCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content
				><BarChart
					items={unidItems}
					color="orange"
					labelWidth="w-32"
					bind:selected={selUnid}
				/></Card.Content
			>
		</Card.Root>

		<Card.Root class={selDia ? 'ring-1 ring-orange-500/50' : ''}>
			<Card.Header class="pb-2">
				<Card.Title class="text-sm">Despesas por Dia (Vencimento)</Card.Title>
				<Card.Description class="text-xs"
					>{dadosDiaCount} registros · clique para filtrar</Card.Description
				>
			</Card.Header>
			<Card.Content class="pb-2"
				><LineChart items={diaItems} color="orange" bind:selected={selDia} /></Card.Content
			>
		</Card.Root>
	</div>
</div>

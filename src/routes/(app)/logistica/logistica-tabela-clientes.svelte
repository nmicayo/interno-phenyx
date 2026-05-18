<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import SearchIcon from '@tabler/icons-svelte/icons/search';
	import XIcon from '@tabler/icons-svelte/icons/x';

	type ClienteRow = {
		dataEmissao: string;
		cliente: string;
		cnpj: string;
		cidadeCliente: string;
		ufCliente: string;
		vendedor: string;
		unidOrigem: string;
		unidDestino: string;
		clienteABC: string;
		valorMercadoria: number;
		qtdeCTRC: number;
		qtdeVolume: number;
		pesoReal: number;
		valorFrete: number;
	};

	let {
		clientes,
		totalClientesOrigem,
		totalCTRCs,
		totalVolumes,
		totalMercadoria,
		totalPesoReal,
		totalFrete,
		busca = $bindable(),
		fABC = $bindable(),
		optsABC,
		temFiltro,
		limparTudo,
		num,
		brl,
		abcColor
	}: {
		clientes: ClienteRow[];
		totalClientesOrigem: number;
		totalCTRCs: number;
		totalVolumes: number;
		totalMercadoria: number;
		totalPesoReal: number;
		totalFrete: number;
		busca: string;
		fABC: string;
		optsABC: string[];
		temFiltro: boolean;
		limparTudo: () => void;
		num: (valor: number) => string;
		brl: (valor: number) => string;
		abcColor: Record<string, 'default' | 'secondary' | 'outline'>;
	} = $props();
</script>

<Card.Root>
	<Card.Header class="gap-3">
		<div class="flex flex-col gap-1">
			<Card.Title>Detalhamento por Cliente</Card.Title>
			<Card.Description
				>{clientes.length} de {totalClientesOrigem} registros · {num(totalCTRCs)} CTRCs · {num(
					totalVolumes
				)} volumes</Card.Description
			>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<div class="relative min-w-40 flex-1">
				<SearchIcon class="text-muted-foreground absolute top-2.5 left-2.5 size-4" />
				<Input
					class="h-8 pl-8 text-sm"
					placeholder="Buscar cliente, CNPJ, cidade..."
					bind:value={busca}
				/>
			</div>
			<Select.Root type="single" bind:value={fABC}>
				<Select.Trigger class="h-8 w-28 text-sm"
					>{fABC ? `Curva ${fABC}` : 'Curva ABC'}</Select.Trigger
				>
				<Select.Content>
					{#each optsABC as curva (curva)}<Select.Item value={curva}>Curva {curva}</Select.Item
						>{/each}
				</Select.Content>
			</Select.Root>
			{#if temFiltro}
				<Button variant="ghost" size="sm" class="h-8 gap-1 px-2" onclick={limparTudo}>
					<XIcon class="size-3.5" /> Limpar
				</Button>
			{/if}
		</div>
	</Card.Header>
	<Card.Content class="p-0">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>Data Emissão</Table.Head>
					<Table.Head>Cliente</Table.Head>
					<Table.Head>CNPJ</Table.Head>
					<Table.Head>Cidade / UF</Table.Head>
					<Table.Head>Vendedor</Table.Head>
					<Table.Head>Rota</Table.Head>
					<Table.Head class="text-center">ABC</Table.Head>
					<Table.Head class="text-right">Vlr Mercadoria</Table.Head>
					<Table.Head class="text-right">CTRCs</Table.Head>
					<Table.Head class="text-right">Volumes</Table.Head>
					<Table.Head class="text-right">Peso Real (kg)</Table.Head>
					<Table.Head class="text-right">Valor Frete</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each clientes as registro (`${registro.cnpj}-${registro.dataEmissao}-${registro.cliente}-${registro.valorFrete}`)}
					<Table.Row>
						<Table.Cell class="text-muted-foreground font-mono text-sm whitespace-nowrap"
							>{registro.dataEmissao || '—'}</Table.Cell
						>
						<Table.Cell class="font-medium">{registro.cliente}</Table.Cell>
						<Table.Cell class="text-muted-foreground font-mono text-xs"
							>{registro.cnpj || '—'}</Table.Cell
						>
						<Table.Cell class="text-muted-foreground"
							>{registro.cidadeCliente} / {registro.ufCliente}</Table.Cell
						>
						<Table.Cell class="text-muted-foreground">{registro.vendedor || '—'}</Table.Cell>
						<Table.Cell class="text-muted-foreground"
							>{registro.unidOrigem} → {registro.unidDestino}</Table.Cell
						>
						<Table.Cell class="text-center">
							<Badge variant={abcColor[registro.clienteABC] ?? 'outline'}
								>{registro.clienteABC}</Badge
							>
						</Table.Cell>
						<Table.Cell class="text-right">{brl(registro.valorMercadoria)}</Table.Cell>
						<Table.Cell class="text-right">{num(registro.qtdeCTRC)}</Table.Cell>
						<Table.Cell class="text-right">{num(registro.qtdeVolume)}</Table.Cell>
						<Table.Cell class="text-right">{num(registro.pesoReal)}</Table.Cell>
						<Table.Cell class="text-right font-semibold text-orange-500"
							>{brl(registro.valorFrete)}</Table.Cell
						>
					</Table.Row>
				{/each}
			</Table.Body>
			{#if clientes.length > 0}
				<Table.Footer>
					<Table.Row>
						<Table.Cell colspan={7} class="font-semibold">Total</Table.Cell>
						<Table.Cell class="text-right font-semibold">{brl(totalMercadoria)}</Table.Cell>
						<Table.Cell class="text-right font-semibold">{num(totalCTRCs)}</Table.Cell>
						<Table.Cell class="text-right font-semibold">{num(totalVolumes)}</Table.Cell>
						<Table.Cell class="text-right font-semibold">{num(totalPesoReal)}</Table.Cell>
						<Table.Cell class="text-right font-bold text-orange-500">{brl(totalFrete)}</Table.Cell>
					</Table.Row>
				</Table.Footer>
			{/if}
		</Table.Root>
	</Card.Content>
</Card.Root>

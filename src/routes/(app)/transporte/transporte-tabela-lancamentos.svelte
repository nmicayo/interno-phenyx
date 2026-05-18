<script lang="ts">
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import SearchIcon from '@tabler/icons-svelte/icons/search';
	import XIcon from '@tabler/icons-svelte/icons/x';

	type LancamentoRow = {
		numLancto: number;
		fornecedor: string;
		evento: string;
		unidPagadora: string;
		valorParcela: number;
		dataVencimento: string;
		dataPagamento: string;
		dataConciliacao: string;
	};

	let {
		lancamentos,
		totalLancamentosOrigem,
		totalDespesas,
		busca = $bindable(),
		fUnid = $bindable(),
		fStatus = $bindable(),
		optsUnid,
		optsStatus,
		temFiltro,
		limparTudo,
		statusLancamento,
		statusVariant,
		statusLabel,
		brl
	}: {
		lancamentos: LancamentoRow[];
		totalLancamentosOrigem: number;
		totalDespesas: number;
		busca: string;
		fUnid: string;
		fStatus: string;
		optsUnid: string[];
		optsStatus: string[];
		temFiltro: boolean;
		limparTudo: () => void;
		statusLancamento: (lancamento: LancamentoRow) => string;
		statusVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'>;
		statusLabel: Record<string, string>;
		brl: (valor: number) => string;
	} = $props();
</script>

<Card.Root>
	<Card.Header class="gap-3">
		<div class="flex flex-col gap-1">
			<Card.Title>Detalhamento de Lançamentos</Card.Title>
			<Card.Description
				>{lancamentos.length} de {totalLancamentosOrigem} registros · {brl(
					totalDespesas
				)}</Card.Description
			>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<div class="relative min-w-40 flex-1">
				<SearchIcon class="text-muted-foreground absolute top-2.5 left-2.5 size-4" />
				<Input
					class="h-8 pl-8 text-sm"
					placeholder="Buscar fornecedor, evento..."
					bind:value={busca}
				/>
			</div>
			<Select.Root type="single" bind:value={fUnid}>
				<Select.Trigger class="h-8 w-36 text-sm">{fUnid || 'Unid. Pagadora'}</Select.Trigger>
				<Select.Content>
					{#each optsUnid as unidade (unidade)}<Select.Item value={unidade}>{unidade}</Select.Item
						>{/each}
				</Select.Content>
			</Select.Root>
			<Select.Root type="single" bind:value={fStatus}>
				<Select.Trigger class="h-8 w-32 text-sm"
					>{fStatus ? statusLabel[fStatus] : 'Status'}</Select.Trigger
				>
				<Select.Content>
					{#each optsStatus as status (status)}<Select.Item value={status}
							>{statusLabel[status]}</Select.Item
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
					<Table.Head>Nº Lançto</Table.Head>
					<Table.Head>Fornecedor</Table.Head>
					<Table.Head>Evento</Table.Head>
					<Table.Head>Unid. Pagadora</Table.Head>
					<Table.Head class="text-right">Valor Parcela</Table.Head>
					<Table.Head>Vencimento</Table.Head>
					<Table.Head>Pagamento</Table.Head>
					<Table.Head>Conciliação</Table.Head>
					<Table.Head class="text-center">Status</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each lancamentos as lancamento (`${lancamento.numLancto}-${lancamento.dataVencimento}-${lancamento.valorParcela}`)}
					{@const status = statusLancamento(lancamento)}
					<Table.Row>
						<Table.Cell class="text-muted-foreground font-mono text-xs"
							>{lancamento.numLancto}</Table.Cell
						>
						<Table.Cell class="font-medium">{lancamento.fornecedor}</Table.Cell>
						<Table.Cell class="text-muted-foreground">{lancamento.evento}</Table.Cell>
						<Table.Cell class="text-muted-foreground">{lancamento.unidPagadora}</Table.Cell>
						<Table.Cell class="text-right font-semibold">{brl(lancamento.valorParcela)}</Table.Cell>
						<Table.Cell class="text-muted-foreground">{lancamento.dataVencimento || '—'}</Table.Cell
						>
						<Table.Cell class="text-muted-foreground">{lancamento.dataPagamento || '—'}</Table.Cell>
						<Table.Cell class="text-muted-foreground"
							>{lancamento.dataConciliacao || '—'}</Table.Cell
						>
						<Table.Cell class="text-center">
							<Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
			{#if lancamentos.length > 0}
				<Table.Footer>
					<Table.Row>
						<Table.Cell colspan={4} class="font-semibold">Total</Table.Cell>
						<Table.Cell class="text-destructive text-right font-bold"
							>{brl(totalDespesas)}</Table.Cell
						>
						<Table.Cell colspan={4}></Table.Cell>
					</Table.Row>
				</Table.Footer>
			{/if}
		</Table.Root>
	</Card.Content>
</Card.Root>

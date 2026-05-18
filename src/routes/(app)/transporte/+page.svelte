<script lang="ts">
	import TransporteAnalisePainel from './transporte-analise-painel.svelte';
	import TransporteTabelaLancamentos from './transporte-tabela-lancamentos.svelte';
	import type { PageData } from './$types';

	const { data }: { data: PageData } = $props();

	const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
	const brlMil = (v: number) => {
		if (v >= 1_000_000)
			return `R$ ${(v / 1_000_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mi`;
		return `R$ ${(v / 1_000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Mil`;
	};

	// ── Opções dos dropdowns ──────────────────────────────────────────────────
	const optsUnid = $derived(
		[...new Set(data.lancamentos.map((l) => l.unidPagadora).filter(Boolean))].sort()
	);
	const optsStatus = ['conciliado', 'pago', 'pendente', 'vencido'];

	// ── Filtros de dropdown ───────────────────────────────────────────────────
	let busca = $state('');
	let fUnid = $state('');
	let fStatus = $state('');

	// ── Seleções dos gráficos (cross-filter) ──────────────────────────────────
	let selFornecedor = $state('');
	let selEvento = $state('');
	let selDia = $state('');
	let selUnid = $state('');

	const temFiltro = $derived(
		Boolean(busca.trim() || fUnid || fStatus || selFornecedor || selEvento || selDia || selUnid)
	);

	function limparTudo() {
		busca = '';
		fUnid = '';
		fStatus = '';
		selFornecedor = '';
		selEvento = '';
		selDia = '';
		selUnid = '';
	}

	// ── Helpers ───────────────────────────────────────────────────────────────
	function parseData(s: string): number | null {
		const [d, m, a] = s.split('/');
		if (!d || !m || !a) return null;
		return new Date(Number(a), Number(m) - 1, Number(d)).getTime();
	}

	const inicioDoDiaAtual = () => {
		const agora = new Date();
		return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
	};

	function statusLancamento(l: {
		dataPagamento: string;
		dataConciliacao: string;
		dataVencimento: string;
	}) {
		const hoje = inicioDoDiaAtual();
		if (l.dataConciliacao) return 'conciliado';
		if (l.dataPagamento) {
			const dt = parseData(l.dataPagamento);
			if (dt !== null && dt <= hoje) return 'pago';
		}
		if (l.dataVencimento) {
			const dt = parseData(l.dataVencimento);
			if (dt !== null && dt < hoje) return 'vencido';
		}
		return 'pendente';
	}

	type Lanc = (typeof data.lancamentos)[0];

	function aplicarFiltros(
		arr: Lanc[],
		opts: { fornecedor?: string; evento?: string; dia?: string; unid?: string }
	) {
		return arr.filter((l) => {
			if (opts.fornecedor && l.fornecedor !== opts.fornecedor) return false;
			if (opts.evento && l.evento !== opts.evento) return false;
			if (opts.unid && l.unidPagadora !== opts.unid) return false;
			if (opts.dia) {
				const ref = l.dataVencimento || l.dataPagamento;
				if (ref !== opts.dia) return false;
			}
			return true;
		});
	}

	function agrupar(arr: Lanc[], key: 'fornecedor' | 'evento' | 'unidPagadora', top: number) {
		return Object.entries(
			arr.reduce<Record<string, number>>((acc, l) => {
				const k = l[key] || '(sem)';
				acc[k] = (acc[k] ?? 0) + l.valorParcela;
				return acc;
			}, {})
		)
			.sort(([, a], [, b]) => b - a)
			.slice(0, top)
			.map(([label, value]) => ({ label, value, formatted: brl(value) }));
	}

	function agruparPorDia(arr: Lanc[]) {
		return Object.entries(
			arr.reduce<Record<string, number>>((acc, l) => {
				const k = l.dataVencimento || l.dataPagamento;
				if (!k) return acc;
				acc[k] = (acc[k] ?? 0) + l.valorParcela;
				return acc;
			}, {})
		)
			.sort(([a], [b]) => {
				const p = (d: string) => {
					const [dd, mm, aa] = d.split('/');
					return new Date(Number(aa), Number(mm) - 1, Number(dd)).getTime();
				};
				return p(a) - p(b);
			})
			.map(([label, value]) => ({ label, value, formatted: brlMil(value) }));
	}

	// ── Base: filtros dropdown + busca + status ───────────────────────────────
	const base = $derived(
		data.lancamentos.filter((l) => {
			if (fUnid && l.unidPagadora !== fUnid) return false;
			if (fStatus && statusLancamento(l) !== fStatus) return false;
			if (busca.trim().length >= 2) {
				const q = busca.toLowerCase();
				if (
					!l.fornecedor.toLowerCase().includes(q) &&
					!l.evento.toLowerCase().includes(q) &&
					!l.unidPagadora.toLowerCase().includes(q)
				)
					return false;
			}
			return true;
		})
	);

	// ── Dados de cada gráfico: filtrados por TODAS as outras seleções ─────────
	const dadosFornecedor = $derived(
		aplicarFiltros(base, { evento: selEvento, dia: selDia, unid: selUnid })
	);
	const dadosEvento = $derived(
		aplicarFiltros(base, { fornecedor: selFornecedor, dia: selDia, unid: selUnid })
	);
	const dadosDia = $derived(
		aplicarFiltros(base, { fornecedor: selFornecedor, evento: selEvento, unid: selUnid })
	);
	const dadosUnid = $derived(
		aplicarFiltros(base, { fornecedor: selFornecedor, evento: selEvento, dia: selDia })
	);

	const fornecedorItems = $derived(agrupar(dadosFornecedor, 'fornecedor', 10));
	const eventoItems = $derived(agrupar(dadosEvento, 'evento', 8));
	const diaItems = $derived(agruparPorDia(dadosDia));
	const unidItems = $derived(agrupar(dadosUnid, 'unidPagadora', 8));

	// ── Tabela: todas as seleções aplicadas ───────────────────────────────────
	const lancamentos = $derived(
		aplicarFiltros(base, {
			fornecedor: selFornecedor,
			evento: selEvento,
			dia: selDia,
			unid: selUnid
		})
	);

	// ── KPIs ──────────────────────────────────────────────────────────────────
	const totalDespesas = $derived(lancamentos.reduce((s, l) => s + l.valorParcela, 0));
	const totalPago = $derived(
		lancamentos
			.filter((l) => ['pago', 'conciliado'].includes(statusLancamento(l)))
			.reduce((s, l) => s + l.valorParcela, 0)
	);
	const totalPendente = $derived(totalDespesas - totalPago);

	const statusVariant: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
		conciliado: 'default',
		pago: 'secondary',
		pendente: 'outline',
		vencido: 'destructive'
	};
	const statusLabel: Record<string, string> = {
		conciliado: 'Conciliado',
		pago: 'Pago',
		pendente: 'Pendente',
		vencido: 'Vencido'
	};
</script>

<div class="flex flex-col gap-4">
	<TransporteAnalisePainel
		bind:selFornecedor
		bind:selEvento
		bind:selDia
		bind:selUnid
		bind:fStatus
		{temFiltro}
		{statusLabel}
		{limparTudo}
		{brlMil}
		{totalDespesas}
		{totalPago}
		{totalPendente}
		dadosFornecedorCount={dadosFornecedor.length}
		dadosEventoCount={dadosEvento.length}
		dadosUnidCount={dadosUnid.length}
		dadosDiaCount={dadosDia.length}
		{fornecedorItems}
		{eventoItems}
		{unidItems}
		{diaItems}
	/>

	<TransporteTabelaLancamentos
		bind:busca
		bind:fUnid
		bind:fStatus
		{lancamentos}
		totalLancamentosOrigem={data.lancamentos.length}
		{totalDespesas}
		{optsUnid}
		{optsStatus}
		{temFiltro}
		{limparTudo}
		{statusLancamento}
		{statusVariant}
		{statusLabel}
		{brl}
	/>
</div>

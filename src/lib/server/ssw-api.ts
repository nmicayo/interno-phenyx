import { error } from '@sveltejs/kit';
import { SSW_BASE_URL, SSW_AUTH, SSW_CODIGO_CLIENTE, SSW_CODIGO_CAIXA } from '$env/static/private';

const BASE_URL = SSW_BASE_URL;
const AUTH = SSW_AUTH;
const CODIGO_CLIENTE = SSW_CODIGO_CLIENTE;
const CODIGO_CAIXA = SSW_CODIGO_CAIXA;
const tempoLimiteMs = 15_000;
const cacheTtlMs = 60_000;
const backoffAutenticacaoMs = [60_000, 120_000, 240_000, 600_000] as const;

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface ClienteRow {
	cliente: string;
	cnpj: string;
	clienteABC: string;
	cidadeCliente: string;
	ufCliente: string;
	vendedor: string;
	unidOrigem: string;
	unidDestino: string;
	dataEmissao: string;
	valorMercadoria: number;
	qtdeCTRC: number;
	qtdeVolume: number;
	m3: number;
	pesoReal: number;
	pesoCalc: number;
	valorFrete: number;
}

export interface LancamentoCaixa {
	numLancto: number;
	unidPagadora: string;
	fornecedor: string;
	evento: string;
	valorParcela: number;
	dataVencimento: string;
	dataPagamento: string;
	dataConciliacao: string;
}

interface CsvCacheEntry {
	expiresAt: number;
	linhas: string[][];
}

interface EstadoProtecaoAutenticacao {
	falhasConsecutivas: number;
	bloqueadoAte: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const csvCache = new Map<string, CsvCacheEntry>();
const requisicoesEmAndamento = new Map<string, Promise<string[][]>>();
const estadoProtecaoAutenticacao: EstadoProtecaoAutenticacao = {
	falhasConsecutivas: 0,
	bloqueadoAte: 0
};

const copiarLinhasCsv = (linhas: string[][]) => linhas.map((colunas) => [...colunas]);

const formatarTempoRestante = (tempoMs: number) => {
	const segundos = Math.max(1, Math.ceil(tempoMs / 1_000));

	if (segundos < 60) {
		return `${segundos}s`;
	}

	return `${Math.ceil(segundos / 60)}min`;
};

const obterMensagemBloqueioAutenticacao = (bloqueadoAte: number) =>
	`Integracao com o SSW temporariamente pausada por falhas de autenticacao. Aguarde ${formatarTempoRestante(Math.max(0, bloqueadoAte - Date.now()))} e revise as credenciais da API antes de tentar novamente.`;

const validarProtecaoAutenticacao = () => {
	const tempoRestanteMs = estadoProtecaoAutenticacao.bloqueadoAte - Date.now();

	if (tempoRestanteMs > 0) {
		throw error(503, obterMensagemBloqueioAutenticacao(estadoProtecaoAutenticacao.bloqueadoAte));
	}
};

const resetarProtecaoAutenticacao = () => {
	if (estadoProtecaoAutenticacao.falhasConsecutivas > 0 || estadoProtecaoAutenticacao.bloqueadoAte > 0) {
		console.info('[SSW] Autenticacao restabelecida; protecao de tentativas resetada.');
	}

	estadoProtecaoAutenticacao.falhasConsecutivas = 0;
	estadoProtecaoAutenticacao.bloqueadoAte = 0;
};

const registrarFalhaAutenticacao = (status: number, path: string): never => {
	estadoProtecaoAutenticacao.falhasConsecutivas += 1;

	const esperaMs =
		backoffAutenticacaoMs[
			Math.min(estadoProtecaoAutenticacao.falhasConsecutivas - 1, backoffAutenticacaoMs.length - 1)
		];

	estadoProtecaoAutenticacao.bloqueadoAte = Date.now() + esperaMs;

	console.warn(
		`[SSW] Falha de autenticacao ${status} em ${path}. Entrando em backoff por ${formatarTempoRestante(esperaMs)} (tentativa consecutiva ${estadoProtecaoAutenticacao.falhasConsecutivas}).`
	);

	throw error(503, obterMensagemBloqueioAutenticacao(estadoProtecaoAutenticacao.bloqueadoAte));
};

const obterLinhasCacheadas = (path: string) => {
	const cache = csvCache.get(path);

	if (!cache) {
		return null;
	}

	if (cache.expiresAt <= Date.now()) {
		csvCache.delete(path);
		return null;
	}

	return copiarLinhasCsv(cache.linhas);
};

const carregarCsv = async (path: string): Promise<string[][]> => {
	validarProtecaoAutenticacao();

	let res: Response;

	try {
		res = await fetch(`${BASE_URL}${path}`, {
			headers: { Authorization: AUTH },
			signal: AbortSignal.timeout(tempoLimiteMs)
		});
	} catch (error: unknown) {
		if (error instanceof Error && ['AbortError', 'TimeoutError'].includes(error.name)) {
			throw new Error(`SSW API timeout apos ${tempoLimiteMs}ms: ${path}`, { cause: error });
		}

		throw error;
	}

	if ([401, 403].includes(res.status)) {
		registrarFalhaAutenticacao(res.status, path);
	}

	if (!res.ok) {
		throw new Error(`SSW API erro ${res.status}: ${path}`);
	}

	resetarProtecaoAutenticacao();

	const buffer = await res.arrayBuffer();
	const texto = new TextDecoder('windows-1252').decode(buffer);

	return texto
		.split('\n')
		.filter((linha) => linha.trim().length > 0)
		.map((linha) => linha.split(';').map((coluna) => coluna.trim().replace(/^"|"$/g, '')));
};

async function fetchCsv(path: string): Promise<string[][]> {
	validarProtecaoAutenticacao();

	const linhasCacheadas = obterLinhasCacheadas(path);
	if (linhasCacheadas) {
		return linhasCacheadas;
	}

	const requisicaoExistente = requisicoesEmAndamento.get(path);
	if (requisicaoExistente) {
		return copiarLinhasCsv(await requisicaoExistente);
	}

	const requisicao = carregarCsv(path);
	requisicoesEmAndamento.set(path, requisicao);

	try {
		const linhas = await requisicao;
		csvCache.set(path, {
			expiresAt: Date.now() + cacheTtlMs,
			linhas: copiarLinhasCsv(linhas)
		});

		return linhas;
	} finally {
		requisicoesEmAndamento.delete(path);
	}
}

function parseBR(valor: string): number {
	// Converte "1.234,56" → 1234.56
	return parseFloat(valor.replace(/\./g, '').replace(',', '.')) || 0;
}

// ─── Clientes (CTRCs emitidos mensais) ────────────────────────────────────────

export async function buscarClientes(): Promise<ClienteRow[]> {
	const linhas = await fetchCsv(`/api/bi2/pnx/cliente?codigo=${CODIGO_CLIENTE}`);

	return linhas
		.filter((cols) => cols[0] === '2')
		.map((cols) => ({
			cliente: cols[1] ?? '',
			cnpj: cols[2] ?? '',
			clienteABC: cols[3] ?? '',
			cidadeCliente: cols[4] ?? '',
			ufCliente: cols[5] ?? '',
			vendedor: cols[6] ?? '',
			unidOrigem: cols[7] ?? '',
			unidDestino: cols[8] ?? '',
			dataEmissao: cols[16] ?? '', // data de emissão do CTe
			valorMercadoria: parseBR(cols[9] ?? '0'),
			qtdeCTRC: parseBR(cols[10] ?? '0'),
			qtdeVolume: parseBR(cols[11] ?? '0'),
			m3: parseBR(cols[12] ?? '0'),
			pesoReal: parseBR(cols[13] ?? '0'),
			pesoCalc: parseBR(cols[14] ?? '0'),
			valorFrete: parseBR(cols[15] ?? '0')
		}));
}

// ─── Caixa (lançamentos financeiros) ─────────────────────────────────────────

export async function buscarCaixa(): Promise<LancamentoCaixa[]> {
	const linhas = await fetchCsv(`/api/bi2/pnx/caixa?codigo=${CODIGO_CAIXA}`);

	// Primeira linha é o cabeçalho — pular
	return linhas.slice(1).map((cols) => ({
		numLancto: parseInt(cols[0] ?? '0', 10),
		unidPagadora: cols[1] ?? '',
		fornecedor: cols[2] ?? '',
		evento: cols[3] ?? '',
		valorParcela: parseBR(cols[4] ?? '0'),
		dataVencimento: cols[5] ?? '',
		dataPagamento: cols[6] ?? '',
		dataConciliacao: (cols[7] ?? '').trim()
	}));
}

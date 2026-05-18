const sufixoEmpresarialRegex =
	/[\s,]+(?:LTDA\.?|LIMITADA|S\.?\/?A\.?|S\/A|ME|EPP|EIRELI|CIA\.?|COMPANHIA|IND\.?\s*E\s*COM\.?)\.?\s*$/i;

export const normalizarNomeCliente = (nome: string) =>
	nome.toUpperCase().trim().replace(sufixoEmpresarialRegex, '').replace(/\s+/g, ' ').trim();

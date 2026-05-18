<script lang="ts">
	interface Point {
		label: string;
		value: number;
		formatted: string;
	}

	let {
		items,
		color = 'orange',
		selected = $bindable(''),
		onselect
	}: {
		items: Point[];
		color?: 'orange' | 'blue' | 'green';
		selected?: string;
		onselect?: (label: string) => void;
	} = $props();

	const W = 800;
	const H = 160;
	const PAD_X = 8;
	const PAD_Y = 16;
	const LABEL_H = 20;
	const CHART_H = H - PAD_Y * 2 - LABEL_H;

	const max = $derived(Math.max(...items.map((i) => i.value), 1));
	const n   = $derived(items.length);

	const pts = $derived(
		items.map((item, i) => ({
			...item,
			x: n <= 1 ? W / 2 : PAD_X + (i / (n - 1)) * (W - PAD_X * 2),
			y: PAD_Y + (1 - item.value / max) * CHART_H
		}))
	);

	const linePath = $derived(
		pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
	);

	const areaPath = $derived(
		pts.length === 0
			? ''
			: linePath +
				` L${pts[pts.length - 1]!.x.toFixed(1)},${(PAD_Y + CHART_H).toFixed(1)}` +
				` L${pts[0]!.x.toFixed(1)},${(PAD_Y + CHART_H).toFixed(1)} Z`
	);

	const labelStep = $derived(n <= 10 ? 1 : n <= 20 ? 2 : n <= 31 ? 3 : Math.ceil(n / 10));

	const strokeColor = $derived(
		({ orange: '#f97316', blue: '#3b82f6', green: '#22c55e' } as Record<string, string>)[color] ?? '#f97316'
	);

	let hovered = $state<number | null>(null);

	function handleClick(label: string) {
		const next = selected === label ? '' : label;
		selected = next;
		onselect?.(next);
	}
</script>

{#if pts.length === 0}
	<p class="text-muted-foreground py-6 text-center text-xs">Sem dados de data disponíveis</p>
{:else}
<div class="w-full overflow-x-auto">
	<svg
		viewBox="0 0 {W} {H}"
		class="w-full"
		style="height: 180px;"
		role="img"
		aria-label="Gráfico de linha"
	>
		<!-- Linhas de grade -->
		{#each [0.25, 0.5, 0.75, 1] as frac}
			<line
				x1={PAD_X} y1={PAD_Y + (1 - frac) * CHART_H}
				x2={W - PAD_X} y2={PAD_Y + (1 - frac) * CHART_H}
				stroke="currentColor" stroke-opacity="0.08" stroke-width="1"
			/>
		{/each}

		<!-- Área -->
		<path d={areaPath} fill={strokeColor} fill-opacity="0.12" />

		<!-- Linha -->
		<path d={linePath} fill="none" stroke={strokeColor} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />

		<!-- Linha vertical do selecionado -->
		{#each pts as pt}
			{#if selected === pt.label}
				<line
					x1={pt.x} y1={PAD_Y}
					x2={pt.x} y2={PAD_Y + CHART_H}
					stroke={strokeColor} stroke-width="1.5" stroke-dasharray="3 3" stroke-opacity="0.7"
				/>
			{/if}
		{/each}

		<!-- Pontos e interação -->
		{#each pts as pt, i}
			{@const isSelected = selected === pt.label}
			{@const isHovered = hovered === i}

			{#if i % labelStep === 0}
				<text
					x={pt.x} y={H - 4}
					text-anchor="middle" font-size="9"
					fill="currentColor"
					fill-opacity={selected && !isSelected ? 0.3 : 0.5}
				>
					{pt.label}
				</text>
			{/if}

			<circle
				cx={pt.x} cy={pt.y}
				r={isSelected ? 6 : isHovered ? 5 : 3}
				fill={isSelected || isHovered ? strokeColor : strokeColor}
				fill-opacity={selected && !isSelected ? 0.3 : 1}
				stroke="var(--card)" stroke-width="1.5"
				style="transition: r 0.1s"
			/>

			<rect
				role="button"
				tabindex="-1"
				aria-label="{pt.label}: {pt.formatted}"
				x={pt.x - 12} y={0} width={24} height={H - LABEL_H}
				fill="transparent"
				style="cursor: pointer"
				onmouseenter={() => (hovered = i)}
				onmouseleave={() => (hovered = null)}
				onclick={() => handleClick(pt.label)}
				onkeydown={(e) => e.key === 'Enter' && handleClick(pt.label)}
			/>

			<!-- Tooltip -->
			{#if isHovered || isSelected}
				{@const tipX = Math.min(Math.max(pt.x, 60), W - 60)}
				{@const tipY = pt.y > 60 ? pt.y - 36 : pt.y + 12}
				<rect x={tipX - 52} y={tipY} width={104} height={22} rx="4" fill={strokeColor} />
				<text x={tipX} y={tipY + 14} text-anchor="middle" font-size="10" font-weight="600" fill="white">
					{pt.label} · {pt.formatted}
				</text>
			{/if}
		{/each}
	</svg>
</div>
{/if}

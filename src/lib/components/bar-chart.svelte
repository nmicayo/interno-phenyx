<script lang="ts">
	interface BarItem {
		label: string;
		value: number;
		formatted: string;
	}

	let {
		items,
		color = 'orange',
		labelWidth = 'w-36',
		selected = $bindable(''),
		onselect
	}: {
		items: BarItem[];
		color?: 'orange' | 'blue' | 'green';
		labelWidth?: string;
		selected?: string;
		onselect?: (label: string) => void;
	} = $props();

	const max = $derived(Math.max(...items.map((i) => i.value), 1));

	const barColor = $derived(
		({ orange: 'bg-orange-500', blue: 'bg-blue-500', green: 'bg-green-500' } as Record<string, string>)[color] ?? 'bg-orange-500'
	);

	const barColorMuted = $derived(
		({ orange: 'bg-orange-500/30', blue: 'bg-blue-500/30', green: 'bg-green-500/30' } as Record<string, string>)[color] ?? 'bg-orange-500/30'
	);

	function handleClick(label: string) {
		const next = selected === label ? '' : label;
		selected = next;
		onselect?.(next);
	}

	const hasSelection = $derived(selected !== '');
</script>

<div class="flex flex-col gap-0.5">
	{#each items as item}
		{@const pct = (item.value / max) * 100}
		{@const isSelected = selected === item.label}
		{@const isDimmed = hasSelection && !isSelected}

		<button
			type="button"
			class="flex w-full cursor-pointer items-center gap-3 rounded py-0.5 transition-opacity hover:opacity-90 {isDimmed ? 'opacity-40' : 'opacity-100'}"
			onclick={() => handleClick(item.label)}
		>
			<span
				class="shrink-0 truncate text-right text-xs text-muted-foreground {labelWidth}"
				title={item.label}
			>
				{item.label}
			</span>

			<div class="relative flex flex-1 items-center">
				<div class="absolute inset-y-0 w-full rounded-md bg-muted/40"></div>
				<div
					class="relative h-6 min-w-[3px] rounded-md transition-all duration-300 {isSelected ? barColor : hasSelection ? barColorMuted : barColor}"
					style="width: {pct}%"
				>
					{#if pct > 30}
						<span class="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white tabular-nums">
							{item.formatted}
						</span>
					{/if}
				</div>
				{#if pct <= 30}
					<span class="ml-2 shrink-0 text-xs font-medium tabular-nums">{item.formatted}</span>
				{/if}
			</div>
		</button>
	{/each}
</div>

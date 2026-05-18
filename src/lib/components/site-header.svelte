<script lang="ts">
	import { page } from '$app/state';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';

	const titulos: Record<string, string> = {
		'/dashboard': 'Dashboard',
		'/logistica': 'Contas a Receber',
		'/transporte': 'Contas a Pagar',
		'/usuarios': 'Usuários'
	};

	const titulo = $derived(
		Object.entries(titulos).find(([path]) => page.url.pathname.startsWith(path))?.[1] ?? 'Interno Phenyx'
	);
</script>

<header class="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
	<div class="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
		<Sidebar.Trigger class="-ml-1" />
		<Separator orientation="vertical" class="mx-2 data-[orientation=vertical]:h-4" />
		<h1 class="text-base font-medium">{titulo}</h1>
	</div>
</header>

<script lang="ts">
	import DashboardIcon from '@tabler/icons-svelte/icons/dashboard';
	import TruckIcon from '@tabler/icons-svelte/icons/truck';
	import RouteIcon from '@tabler/icons-svelte/icons/route';
	import UsersIcon from '@tabler/icons-svelte/icons/users';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import NavMain from './nav-main.svelte';
	import NavUser from './nav-user.svelte';
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	import type { ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof Sidebar.Root> & {
		usuario: { nome: string; email: string; papel: string };
	};

	let { usuario, ...restProps }: Props = $props();

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const navItems: { title: string; url: string; icon: any }[] = $derived([
		{ title: 'Dashboard', url: '/dashboard', icon: DashboardIcon },
		{ title: 'Contas a Receber', url: '/logistica', icon: RouteIcon },
		{ title: 'Contas a Pagar', url: '/transporte', icon: TruckIcon },
		...(usuario.papel === 'ADMIN'
			? [{ title: 'Usuários', url: '/usuarios', icon: UsersIcon }]
			: [])
	]);
</script>

<Sidebar.Root collapsible="offcanvas" {...restProps}>
	<Sidebar.Header>
		<div class="flex items-center gap-2 px-4 py-3">
			<div class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
				<TruckIcon class="size-4" />
			</div>
			<div class="flex flex-col">
				<span class="text-sm font-semibold leading-none">Interno Phenyx</span>
				<span class="text-xs text-muted-foreground">Phenyx Logística</span>
			</div>
		</div>
	</Sidebar.Header>

	<Sidebar.Content>
		<NavMain items={navItems} />
	</Sidebar.Content>

	<Sidebar.Footer>
		<NavUser {usuario} />
	</Sidebar.Footer>
</Sidebar.Root>

<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import * as Alert from '$lib/components/ui/alert/index.js';
	import CircleAlertIcon from '@lucide/svelte/icons/circle-alert';
	import TruckIcon from '@tabler/icons-svelte/icons/truck';

	let email = $state('');
	let senha = $state('');
	let erro = $state<string | undefined>();
	let carregando = $state(false);

	async function entrar() {
		carregando = true;
		erro = undefined;
		const res = await fetch('/api/usuarios/sessao', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email, senha })
		});
		if (res.ok) {
			window.location.href = '/dashboard';
		} else {
			const data = await res.json();
			erro = data.mensagem ?? 'Credenciais inválidas.';
		}
		carregando = false;
	}
</script>

<div class="bg-background flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
	<div class="flex w-full max-w-sm flex-col gap-6">

		<div class="flex items-center gap-2 self-center">
			<div class="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
				<TruckIcon class="size-4" />
			</div>
			<span class="text-lg font-semibold">Interno Phenyx</span>
		</div>

		<Card.Root>
			<Card.Header class="text-center">
				<Card.Title class="text-xl">Bem-vindo de volta</Card.Title>
				<Card.Description>Acesso restrito à equipe Phenyx Logística</Card.Description>
			</Card.Header>
			<Card.Content>
				<form onsubmit={(e) => { e.preventDefault(); entrar(); }}>
					<div class="grid gap-6">
						<div class="grid gap-2">
							<label for="email" class="text-sm font-medium">E-mail</label>
							<Input
								id="email"
								type="email"
								bind:value={email}
								placeholder="seu@phenyxprojetos.com.br"
								required
								disabled={carregando}
							/>
						</div>
						<div class="grid gap-2">
							<label for="senha" class="text-sm font-medium">Senha</label>
							<Input
								id="senha"
								type="password"
								bind:value={senha}
								placeholder="••••••••"
								required
								disabled={carregando}
							/>
						</div>

						{#if erro}
							<Alert.Root variant="destructive">
								<CircleAlertIcon class="size-4" />
								<Alert.Title>Erro</Alert.Title>
								<Alert.Description>{erro}</Alert.Description>
							</Alert.Root>
						{/if}

						<Button type="submit" class="w-full" disabled={carregando}>
							{carregando ? 'Entrando...' : 'Entrar'}
						</Button>
					</div>
				</form>
			</Card.Content>
		</Card.Root>

		<p class="text-muted-foreground text-center text-xs">
			Phenyx Logística &copy; {new Date().getFullYear()}
		</p>
	</div>
</div>

<script lang="ts">
  import type { PageData } from './$types';
  const { data }: { data: PageData } = $props();
</script>

<div class="cabecalho">
  <h1>Usuários</h1>
  <a href="/usuarios/novo" class="btn-primario">Novo Usuário</a>
</div>

<table>
  <thead>
    <tr>
      <th>Nome</th>
      <th>E-mail</th>
      <th>Papel</th>
      <th>Ativo</th>
      <th>Cadastrado em</th>
    </tr>
  </thead>
  <tbody>
    {#each data.usuarios as u}
      <tr>
        <td>{u.nome}</td>
        <td>{u.email}</td>
        <td><span class="papel papel-{u.papel.nome.toLowerCase()}">{u.papel.nome}</span></td>
        <td>{u.ativo ? 'Sim' : 'Não'}</td>
        <td>{new Date(u.criadoEm).toLocaleDateString('pt-BR')}</td>
      </tr>
    {/each}
  </tbody>
</table>

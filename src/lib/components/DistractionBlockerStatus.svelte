<script lang="ts">
  import { Shield, ShieldCheck } from 'lucide-svelte';

  interface Props {
    isActive?: boolean;
  }

  let { isActive = false }: Props = $props();
</script>

<div class="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm
  {isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}">
  {#if isActive}
    <ShieldCheck size={16} />
    <span class="font-medium">Blocking Active</span>
  {:else}
    <Shield size={16} />
    <span>Blocker Inactive</span>
  {/if}
</div>

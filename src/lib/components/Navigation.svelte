<script lang="ts">
  import { Target, Coffee, BarChart3, Settings } from 'lucide-svelte';

  type View = 'focus' | 'break' | 'analytics' | 'settings';

  interface Props {
    currentView?: View;
    onNavigate?: (view: View) => void;
  }

  let { currentView = 'focus', onNavigate }: Props = $props();

  const navItems: { id: View; icon: typeof Target; label: string }[] = [
    { id: 'focus', icon: Target, label: 'Focus' },
    { id: 'break', icon: Coffee, label: 'Break' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];
</script>

<nav class="flex flex-col gap-2 bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
  {#each navItems as item}
    <button
      onclick={() => onNavigate?.(item.id)}
      class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
        {currentView === item.id 
          ? 'bg-teal-50 text-teal-700' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}"
    >
      <item.icon size={20} />
      <span class="font-medium text-sm">{item.label}</span>
    </button>
  {/each}
</nav>

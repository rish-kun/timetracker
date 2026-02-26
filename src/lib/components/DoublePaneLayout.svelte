<script lang="ts">
  import { Calendar, FileText, ScrollText } from 'lucide-svelte';
  import CalendarView from './CalendarView.svelte';
  import NotesView from './NotesView.svelte';
  import SummaryView from './SummaryView.svelte';

  type Pane = 'calendar' | 'notes' | 'summary';

  interface Props {
    activePane?: Pane;
    onPaneChange?: (pane: Pane) => void;
    refreshKey?: number;
  }

  let { activePane = 'notes', onPaneChange, refreshKey = 0 }: Props = $props();

  const panes: { id: Pane; icon: typeof Calendar; label: string }[] = [
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
    { id: 'notes', icon: FileText, label: 'Notes' },
    { id: 'summary', icon: ScrollText, label: 'Summary' },
  ];
</script>

<div class="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
  <div class="flex border-b border-slate-100">
    {#each panes as pane}
      <button
        onclick={() => onPaneChange?.(pane.id)}
        class="flex-1 flex items-center justify-center gap-2 py-3 px-4 transition-colors
          {activePane === pane.id 
            ? 'bg-teal-50 text-teal-700 border-b-2 border-teal-500' 
            : 'text-slate-500 hover:bg-slate-50'}"
      >
        <pane.icon size={18} />
        <span class="text-sm font-medium">{pane.label}</span>
      </button>
    {/each}
  </div>
  
  <div class="flex-1 p-4 overflow-auto">
    {#if activePane === 'calendar'}
      <CalendarView {refreshKey} />
    {:else if activePane === 'notes'}
      <NotesView {refreshKey} />
    {:else}
      <SummaryView {refreshKey} />
    {/if}
  </div>
</div>

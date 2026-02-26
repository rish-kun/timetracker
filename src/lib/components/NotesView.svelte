<script lang="ts">
  import { FileText } from 'lucide-svelte';
  import { saveNote, getNotes, type Note } from '$lib/db';
  import { onMount } from 'svelte';

  interface Props {
    refreshKey?: number;
  }

  let { refreshKey = 0 }: Props = $props();

  let notes = $state<Note[]>([]);
  let currentNote = $state('');
  let saving = $state(false);
  let currentSessionId = $state<number | undefined>(undefined);

  onMount(async () => {
    await loadNotes();
  });

  $effect(() => {
    if (refreshKey) {
      loadNotes();
    }
  });

  async function loadNotes() {
    notes = await getNotes();
  }

  async function saveCurrentNote() {
    if (!currentNote.trim()) return;
    
    saving = true;
    try {
      await saveNote({
        content: currentNote,
        session_id: currentSessionId,
        created_at: new Date().toISOString()
      });
      currentNote = '';
      await loadNotes();
    } catch (e) {
      console.error('Failed to save note:', e);
    } finally {
      saving = false;
    }
  }

  function formatDate(isoString: string): string {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function truncateContent(content: string, maxLength: number = 100): string {
    if (content.length <= maxLength) return content;
    return content.slice(0, maxLength) + '...';
  }
</script>

<div class="h-full flex flex-col">
  <div class="flex-1 flex flex-col min-h-0">
    <div class="flex items-center gap-2 mb-3">
      <FileText size={16} class="text-slate-400" />
      <h3 class="text-sm font-semibold text-slate-700">Quick Note</h3>
    </div>
    
    <textarea
      bind:value={currentNote}
      placeholder="Write a note during your session..."
      class="flex-1 w-full p-3 bg-slate-50 border-0 rounded-xl resize-none text-sm text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 focus:outline-none min-h-[80px]"
    ></textarea>
    
    <button
      onclick={saveCurrentNote}
      disabled={saving || !currentNote.trim()}
      class="mt-2 px-3 py-2 bg-teal-500 hover:bg-teal-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
    >
      {saving ? 'Saving...' : 'Save Note'}
    </button>
  </div>

  <div class="mt-4 pt-4 border-t border-slate-100">
    <h3 class="text-sm font-semibold text-slate-700 mb-3">Recent Notes</h3>
    
    {#if notes.length > 0}
      <div class="space-y-2 max-h-48 overflow-auto">
        {#each notes as note}
          <div class="p-3 bg-slate-50 rounded-lg group">
            <div class="flex items-start justify-between gap-2">
              <p class="text-sm text-slate-600 flex-1">{truncateContent(note.content)}</p>
              <span class="text-xs text-slate-400 whitespace-nowrap">{formatDate(note.created_at)}</span>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <p class="text-xs text-slate-400">No notes yet. Start writing!</p>
    {/if}
  </div>
</div>

<script lang="ts">
  import { invoke } from '@tauri-apps/api/core';

  let isFloating = $state(false);

  async function checkFloatingState() {
    try {
      isFloating = await invoke<boolean>('is_floating_window');
    } catch (e) {
      console.error('Failed to check floating state:', e);
    }
  }

  async function toggleFloating() {
    try {
      await invoke('toggle_floating_window');
      isFloating = !isFloating;
    } catch (e) {
      console.error('Failed to toggle floating window:', e);
    }
  }

  $effect(() => {
    checkFloatingState();
  });
</script>

<button
  onclick={toggleFloating}
  class="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors
         {isFloating ? 'bg-blue-100 text-blue-700' : 'hover:bg-slate-100 text-slate-600'}"
  title={isFloating ? 'Disable floating window' : 'Enable floating window'}
>
  <span>{isFloating ? '⬇ Unfloat' : '⬆ Float'}</span>
</button>

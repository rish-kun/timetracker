<script lang="ts">
  import { Minus, Square, X, Maximize2 } from 'lucide-svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';

  const appWindow = getCurrentWindow();

  async function minimize() {
    await appWindow.minimize();
  }

  async function toggleMaximize() {
    const isMaximized = await appWindow.isMaximized();
    if (isMaximized) {
      await appWindow.unmaximize();
    } else {
      await appWindow.maximize();
    }
  }

  async function close() {
    await appWindow.close();
  }
</script>

<div class="flex items-center gap-1" data-tauri-drag-region>
  <button
    onclick={minimize}
    class="w-10 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded transition-colors"
    aria-label="Minimize"
  >
    <Minus size={14} />
  </button>
  
  <button
    onclick={toggleMaximize}
    class="w-10 h-8 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded transition-colors"
    aria-label="Maximize"
  >
    <Maximize2 size={12} />
  </button>
  
  <button
    onclick={close}
    class="w-10 h-8 flex items-center justify-center text-slate-400 hover:bg-red-500 hover:text-white rounded transition-colors"
    aria-label="Close"
  >
    <X size={14} />
  </button>
</div>

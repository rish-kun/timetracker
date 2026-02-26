<script lang="ts">
  import { Wind } from 'lucide-svelte';

  interface Props {
    isOpen?: boolean;
    onClose?: () => void;
    onComplete?: () => void;
  }

  let { isOpen = false, onClose, onComplete }: Props = $props();
  
  let phase = $state<'inhale' | 'hold' | 'exhale'>('inhale');
  let count = $state(4);
  let intervalId: ReturnType<typeof setInterval> | null = null;

  function startBreathing() {
    count = 4;
    phase = 'inhale';
    intervalId = setInterval(() => {
      if (phase === 'inhale') {
        if (count > 1) {
          count--;
        } else {
          phase = 'hold';
          count = 4;
        }
      } else if (phase === 'hold') {
        if (count > 1) {
          count--;
        } else {
          phase = 'exhale';
          count = 4;
        }
      } else {
        if (count > 1) {
          count--;
        } else {
          count = 4;
          phase = 'inhale';
        }
      }
    }, 1000);
  }

  function stopBreathing() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  $effect(() => {
    if (isOpen) {
      startBreathing();
    } else {
      stopBreathing();
    }
  });

  const scale = $derived(phase === 'inhale' ? 1 + (4 - count) * 0.15 : phase === 'hold' ? 1.6 : 1 + count * 0.15);
  const opacity = $derived(phase === 'hold' ? 1 : 0.6 + (phase === 'inhale' ? (4 - count) * 0.1 : count * 0.1));
</script>

{#if isOpen}
  <div class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
    <div class="bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full mx-4">
      <div class="text-center">
        <h2 class="text-xl font-semibold text-slate-800 mb-6">Take a moment to breathe</h2>
        
        <div class="flex justify-center mb-8">
          <div 
            class="w-32 h-32 rounded-full bg-teal-100 flex items-center justify-center transition-all duration-1000"
            style="transform: scale({scale}); opacity: {opacity}"
          >
            <Wind size={48} class="text-teal-600" />
          </div>
        </div>

        <p class="text-lg text-slate-600 mb-2 capitalize">{phase}</p>
        <p class="text-4xl font-light text-slate-800 mb-8">{count}</p>

        <button
          onclick={onComplete}
          class="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-xl font-medium transition-colors"
        >
          I'm ready to focus
        </button>
      </div>
    </div>
  </div>
{/if}

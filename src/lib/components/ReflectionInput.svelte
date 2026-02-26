<script lang="ts">
  import { Lightbulb } from 'lucide-svelte';

  interface Props {
    value?: string;
    onChange?: (value: string) => void;
  }

  let { value = $bindable(''), onChange }: Props = $props();
</script>

<div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
  <div class="flex items-center gap-2 mb-4">
    <Lightbulb size={20} class="text-amber-500" />
    <h3 class="font-semibold text-slate-800">What did you learn?</h3>
  </div>
  
  <textarea
    bind:value
    oninput={(e) => onChange?.(e.currentTarget.value)}
    placeholder="Reflect on what you accomplished..."
    class="w-full h-32 p-4 bg-slate-50 border-0 rounded-xl resize-none text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 focus:outline-none"
  ></textarea>
  
  <div class="flex justify-end mt-3">
    <button class="px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-medium transition-colors">
      Save Reflection
    </button>
  </div>
</div>

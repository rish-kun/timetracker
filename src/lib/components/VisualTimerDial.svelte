<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    progress?: number;
    totalSeconds?: number;
    onScrub?: (seconds: number) => void;
    children?: Snippet;
  }

  let { progress = 0, totalSeconds = 1500, onScrub, children }: Props = $props();

  const radius = 140;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  
  let isDragging = $state(false);

  function handlePointerDown(e: PointerEvent) {
    isDragging = true;
    (e.target as Element).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent) {
    if (!isDragging) return;
    const svg = e.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    const percent = (angle + Math.PI) / (2 * Math.PI);
    const seconds = Math.round(percent * totalSeconds);
    onScrub?.(Math.max(0, Math.min(totalSeconds, seconds)));
  }

  function handlePointerUp() {
    isDragging = false;
  }

  const strokeDashoffset = $derived(circumference - (progress / totalSeconds) * circumference);
</script>

<div class="relative flex items-center justify-center">
  <svg
    width="300"
    height="300"
    viewBox="0 0 300 300"
    class="transform -rotate-90 cursor-pointer"
    role="slider"
    aria-valuemin="0"
    aria-valuemax={totalSeconds}
    aria-valuenow={progress}
    tabindex="0"
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointercancel={handlePointerUp}
  >
    <circle
      cx="150"
      cy="150"
      r={normalizedRadius}
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      class="text-slate-100"
    />
    <circle
      cx="150"
      cy="150"
      r={normalizedRadius}
      fill="none"
      stroke="currentColor"
      stroke-width={stroke}
      stroke-dasharray={circumference}
      stroke-dashoffset={strokeDashoffset}
      stroke-linecap="round"
      class="text-teal-500 transition-all duration-300"
    />
    <g transform="rotate(90 150 150)">
      <circle
        cx="150"
        cy={stroke + 8}
        r="8"
        fill="currentColor"
        class="text-teal-600 cursor-grab {isDragging ? 'cursor-grabbing' : ''}"
      />
    </g>
  </svg>
  <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
    {@render children?.()}
  </div>
</div>

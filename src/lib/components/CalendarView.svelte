<script lang="ts">
  import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-svelte';
  import { getSessions, type Session } from '$lib/db';
  import { onMount } from 'svelte';

  interface Props {
    refreshKey?: number;
  }

  let { refreshKey = 0 }: Props = $props();

  let currentDate = $state(new Date());
  let sessions = $state<Session[]>([]);
  let selectedDate = $state<Date | null>(null);
  let sessionDates = $state<Set<string>>(new Set());

  onMount(async () => {
    await loadSessions();
  });

  $effect(() => {
    if (refreshKey) {
      loadSessions();
    }
  });

  async function loadSessions() {
    sessions = await getSessions();
    const dates = new Set<string>();
    sessions.forEach(s => {
      dates.add(s.start_time.split('T')[0]);
    });
    sessionDates = dates;
  }

  function getDaysInMonth(date: Date): (Date | null)[] {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  }

  function formatDateKey(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  function getSessionsForDate(date: Date): Session[] {
    const key = formatDateKey(date);
    return sessions.filter(s => s.start_time.split('T')[0] === key);
  }

  function prevMonth() {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  }

  function nextMonth() {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  }

  function selectDate(date: Date) {
    selectedDate = date;
  }

  function formatTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function formatDuration(start: string, end: string): string {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const minutes = Math.round((endDate.getTime() - startDate.getTime()) / 60000);
    return minutes + ' min';
  }

  function isToday(date: Date): boolean {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  function isSelected(date: Date): boolean {
    return selectedDate ? date.toDateString() === selectedDate.toDateString() : false;
  }

  let days = $derived(getDaysInMonth(currentDate));
  let monthName = $derived(currentDate.toLocaleString('default', { month: 'long', year: 'numeric' }));
  let selectedDateSessions = $derived(selectedDate ? getSessionsForDate(selectedDate) : []);
</script>

<div class="h-full flex flex-col">
  <div class="flex items-center justify-between mb-4">
    <button onclick={prevMonth} class="p-1 hover:bg-slate-100 rounded-lg transition-colors">
      <ChevronLeft size={20} class="text-slate-500" />
    </button>
    <span class="text-sm font-semibold text-slate-700">{monthName}</span>
    <button onclick={nextMonth} class="p-1 hover:bg-slate-100 rounded-lg transition-colors">
      <ChevronRight size={20} class="text-slate-500" />
    </button>
  </div>

  <div class="grid grid-cols-7 gap-1 mb-2">
    {#each ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as day}
      <div class="text-center text-xs font-medium text-slate-400 py-1">{day}</div>
    {/each}
  </div>

  <div class="grid grid-cols-7 gap-1 flex-1">
    {#each days as day}
      {#if day}
        <button
          onclick={() => selectDate(day)}
          class="relative aspect-square flex items-center justify-center rounded-lg transition-colors text-sm
            {isToday(day) ? 'bg-teal-100 text-teal-700 font-semibold' : ''}
            {isSelected(day) && !isToday(day) ? 'bg-slate-100 text-slate-700' : ''}
            {!isToday(day) && !isSelected(day) ? 'hover:bg-slate-50 text-slate-600' : ''}"
        >
          {day.getDate()}
          {#if sessionDates.has(formatDateKey(day))}
            <span class="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
              <span class="w-1 h-1 bg-teal-500 rounded-full"></span>
            </span>
          {/if}
        </button>
      {:else}
        <div></div>
      {/if}
    {/each}
  </div>

  {#if selectedDate}
    <div class="mt-4 pt-4 border-t border-slate-100">
      <h4 class="text-sm font-semibold text-slate-700 mb-3">
        {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
      </h4>
      {#if selectedDateSessions.length > 0}
        <div class="space-y-2 max-h-40 overflow-auto">
          {#each selectedDateSessions as session}
            <div class="p-2 bg-slate-50 rounded-lg">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-slate-700">{session.type === 'focus' ? 'Focus' : 'Break'}</span>
                <span class="text-slate-400">{formatDuration(session.start_time, session.end_time)}</span>
              </div>
              <div class="text-xs text-slate-400 mt-1">
                {formatTime(session.start_time)} - {formatTime(session.end_time)}
              </div>
              {#if session.intention}
                <p class="text-xs text-slate-500 mt-1 truncate">{session.intention}</p>
              {/if}
            </div>
          {/each}
        </div>
      {:else}
        <p class="text-xs text-slate-400">No sessions on this day</p>
      {/if}
    </div>
  {/if}
</div>

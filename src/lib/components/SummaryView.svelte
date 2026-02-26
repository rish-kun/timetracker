<script lang="ts">
  import { Clock, Target, TrendingUp, Calendar } from 'lucide-svelte';
  import { getSessions, type Session } from '$lib/db';
  import { onMount } from 'svelte';

  interface Props {
    refreshKey?: number;
  }

  let { refreshKey = 0 }: Props = $props();

  let sessions = $state<Session[]>([]);
  let loading = $state(true);

  onMount(async () => {
    sessions = await getSessions();
    loading = false;
  });

  $effect(() => {
    if (refreshKey) {
      loadSessions();
    }
  });

  async function loadSessions() {
    loading = true;
    sessions = await getSessions();
    loading = false;
  }

  function getTodaySessions(): Session[] {
    const today = new Date().toISOString().split('T')[0];
    return sessions.filter(s => s.start_time.split('T')[0] === today && s.type === 'focus');
  }

  function getThisWeekSessions(): Session[] {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    return sessions.filter(s => new Date(s.start_time) >= weekAgo && s.type === 'focus');
  }

  function getThisMonthSessions(): Session[] {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    return sessions.filter(s => new Date(s.start_time) >= monthStart && s.type === 'focus');
  }

  function calculateTotalMinutes(sessionList: Session[]): number {
    return sessionList.reduce((total, s) => {
      const start = new Date(s.start_time);
      const end = new Date(s.end_time);
      return total + Math.round((end.getTime() - start.getTime()) / 60000);
    }, 0);
  }

  function calculateStreak(): number {
    if (sessions.length === 0) return 0;

    const sortedSessions = [...sessions].sort((a, b) => 
      new Date(b.start_time).getTime() - new Date(a.start_time).getTime())
      .filter(s => s.type === 'focus');

    if (sortedSessions.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const sessionDates = new Set(sortedSessions.map(s => s.start_time.split('T')[0]));

    while (sessionDates.has(currentDate.toISOString().split('T')[0])) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  }

  function formatMinutes(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }

  let todaySessions = $derived(getTodaySessions());
  let todayMinutes = $derived(calculateTotalMinutes(todaySessions));
  let weekSessions = $derived(getThisWeekSessions());
  let weekMinutes = $derived(calculateTotalMinutes(weekSessions));
  let monthSessions = $derived(getThisMonthSessions());
  let monthMinutes = $derived(calculateTotalMinutes(monthSessions));
  let streak = $derived(calculateStreak());
</script>

<div class="h-full overflow-auto">
  {#if loading}
    <div class="flex items-center justify-center py-8">
      <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-500"></div>
    </div>
  {:else}
    <div class="space-y-4">
      <div class="bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl p-4 text-white">
        <div class="flex items-center gap-2 mb-1">
          <Clock size={16} class="text-teal-100" />
          <span class="text-xs text-teal-100 font-medium">Today</span>
        </div>
        <p class="text-3xl font-bold">{formatMinutes(todayMinutes)}</p>
        <p class="text-xs text-teal-100 mt-1">{todaySessions.length} session{todaySessions.length !== 1 ? 's' : ''}</p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="bg-white rounded-xl border border-slate-100 p-4">
          <div class="flex items-center gap-2 mb-1">
            <span class="text-orange-500 text-sm">🔥</span>
            <span class="text-xs text-slate-400">Streak</span>
          </div>
          <p class="text-xl font-bold text-slate-800">{streak}</p>
          <p class="text-xs text-slate-400">days</p>
        </div>

        <div class="bg-white rounded-xl border border-slate-100 p-4">
          <div class="flex items-center gap-2 mb-1">
            <Target size={14} class="text-purple-500" />
            <span class="text-xs text-slate-400">This Week</span>
          </div>
          <p class="text-xl font-bold text-slate-800">{formatMinutes(weekMinutes)}</p>
          <p class="text-xs text-slate-400">{weekSessions.length} sessions</p>
        </div>

        <div class="bg-white rounded-xl border border-slate-100 p-4 col-span-2">
          <div class="flex items-center gap-2 mb-1">
            <TrendingUp size={14} class="text-blue-500" />
            <span class="text-xs text-slate-400">This Month</span>
          </div>
          <p class="text-xl font-bold text-slate-800">{formatMinutes(monthMinutes)}</p>
          <p class="text-xs text-slate-400">{monthSessions.length} sessions</p>
        </div>
      </div>

      {#if sessions.length === 0}
        <div class="text-center py-6">
          <p class="text-sm text-slate-400">No sessions yet. Start your first focus session!</p>
        </div>
      {/if}
    </div>
  {/if}
</div>

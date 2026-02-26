<script lang="ts">
  import { TrendingUp, PieChart } from 'lucide-svelte';

  const weeklyData = [
    { day: 'Mon', hours: 4.5 },
    { day: 'Tue', hours: 6.2 },
    { day: 'Wed', hours: 5.8 },
    { day: 'Thu', hours: 7.1 },
    { day: 'Fri', hours: 4.2 },
    { day: 'Sat', hours: 2.0 },
    { day: 'Sun', hours: 1.5 },
  ];

  const categories = [
    { name: 'Development', value: 45, color: 'bg-teal-500' },
    { name: 'Meetings', value: 25, color: 'bg-blue-500' },
    { name: 'Admin', value: 15, color: 'bg-amber-500' },
    { name: 'Other', value: 15, color: 'bg-slate-400' },
  ];

  const maxHours = Math.max(...weeklyData.map(d => d.hours));
</script>

<div class="space-y-6">
  <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
    <div class="flex items-center gap-2 mb-6">
      <TrendingUp size={20} class="text-teal-600" />
      <h3 class="font-semibold text-slate-800">Weekly Focus Time</h3>
    </div>
    
    <div class="flex items-end justify-between h-40 gap-2">
      {#each weeklyData as day}
        <div class="flex-1 flex flex-col items-center gap-2">
          <div 
            class="w-full bg-teal-100 rounded-t-lg transition-all hover:bg-teal-200"
            style="height: {(day.hours / maxHours) * 100}%"
          >
            <div class="w-full h-full bg-teal-500 rounded-t-lg opacity-80"></div>
          </div>
          <span class="text-xs text-slate-500">{day.day}</span>
        </div>
      {/each}
    </div>
  </div>

  <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
    <div class="flex items-center gap-2 mb-6">
      <PieChart size={20} class="text-teal-600" />
      <h3 class="font-semibold text-slate-800">Time by Category</h3>
    </div>

    <div class="space-y-3">
      {#each categories as cat}
        <div class="flex items-center gap-3">
          <div class="w-3 h-3 rounded-full {cat.color}"></div>
          <span class="flex-1 text-sm text-slate-600">{cat.name}</span>
          <span class="text-sm font-medium text-slate-800">{cat.value}%</span>
        </div>
      {/each}
    </div>

    <div class="mt-6 h-4 rounded-full overflow-hidden flex">
      {#each categories as cat}
        <div class="{cat.color} h-full" style="width: {cat.value}%"></div>
      {/each}
    </div>
  </div>
</div>

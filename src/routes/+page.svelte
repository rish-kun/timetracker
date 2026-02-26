<script lang="ts">
  import TimerControls from '$lib/components/TimerControls.svelte';
  import VisualTimerDial from '$lib/components/VisualTimerDial.svelte';
  import Navigation from '$lib/components/Navigation.svelte';
  import MindfulnessPrompt from '$lib/components/MindfulnessPrompt.svelte';
  import ReflectionInput from '$lib/components/ReflectionInput.svelte';
  import DoublePaneLayout from '$lib/components/DoublePaneLayout.svelte';
  import DistractionBlockerStatus from '$lib/components/DistractionBlockerStatus.svelte';
  import Charts from '$lib/components/Analytics/Charts.svelte';
  import WindowControls from '$lib/components/WindowControls.svelte';
  import FloatingWindowToggle from '$lib/components/FloatingWindowToggle.svelte';
  import SettingsView from '$lib/components/SettingsView.svelte';
  import { initDb, getSettings, saveSession, type Settings, type Session } from '$lib/db';
  import { onMount } from 'svelte';

  let isPlaying = $state(false);
  let progress = $state(0);
  let totalSeconds = $state(1500);
  let currentView = $state<'focus' | 'break' | 'analytics' | 'settings'>('focus');
  let showMindfulness = $state(false);
  let reflection = $state('');
  let distractionBlocking = $state(false);
  let sessionsCompleted = $state(0);
  let currentSessionId = $state<number | null>(null);
  let sessionStartTime = $state<string | null>(null);
  let settings = $state<Settings | null>(null);
  let sessionRefreshKey = $state(0);

  onMount(async () => {
    await initDb();
    settings = await getSettings();
    if (settings) {
      totalSeconds = settings.focus_duration;
    }
  });

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  let elapsedSeconds = $state(0);
  let timerInterval: ReturnType<typeof setInterval> | null = null;

  function startTimer() {
    if (!isPlaying) {
      if (settings?.mindfulness_prompt) {
        showMindfulness = true;
      } else {
        beginSession();
      }
    }
  }

  function beginSession() {
    showMindfulness = false;
    isPlaying = true;
    sessionStartTime = new Date().toISOString();
    timerInterval = setInterval(() => {
      if (elapsedSeconds < totalSeconds) {
        elapsedSeconds++;
        progress = elapsedSeconds;
      } else {
        completeSession();
      }
    }, 1000);
  }

  async function completeSession() {
    pauseTimer();
    
    if (sessionStartTime && currentView === 'focus') {
      const endTime = new Date().toISOString();
      await saveSession({
        start_time: sessionStartTime,
        end_time: endTime,
        intention: '',
        reflection: reflection,
        type: 'focus'
      });
      sessionRefreshKey++;
    }
    
    reflection = '';
    sessionStartTime = null;
    elapsedSeconds = 0;
    progress = 0;
    
    sessionsCompleted++;
    
    if (currentView === 'focus') {
      if (settings?.auto_start_breaks) {
        if (sessionsCompleted >= (settings?.sessions_until_long_break || 4)) {
          totalSeconds = settings?.long_break_duration || 900;
          sessionsCompleted = 0;
        } else {
          totalSeconds = settings?.break_duration || 300;
        }
        currentView = 'break';
        startTimer();
      } else {
        totalSeconds = settings?.break_duration || 300;
        currentView = 'break';
      }
    } else {
      if (settings?.auto_start_focus) {
        totalSeconds = settings?.focus_duration || 1500;
        currentView = 'focus';
        startTimer();
      } else {
        totalSeconds = settings?.focus_duration || 1500;
        currentView = 'focus';
      }
    }
  }

  function pauseTimer() {
    isPlaying = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function stopTimer() {
    pauseTimer();
    sessionStartTime = null;
    elapsedSeconds = 0;
    progress = 0;
    reflection = '';
  }

  function resetTimer() {
    pauseTimer();
    if (currentView === 'focus') {
      totalSeconds = settings?.focus_duration || 1500;
    } else {
      totalSeconds = settings?.break_duration || 300;
    }
    elapsedSeconds = 0;
    progress = 0;
  }

  function handleScrub(seconds: number) {
    elapsedSeconds = seconds;
    progress = seconds;
  }

  async function handleSettingsChange() {
    settings = await getSettings();
    if (!isPlaying) {
      if (currentView === 'focus') {
        totalSeconds = settings?.focus_duration || 1500;
      } else if (currentView === 'break') {
        totalSeconds = sessionsCompleted >= (settings?.sessions_until_long_break || 4) 
          ? (settings?.long_break_duration || 900) 
          : (settings?.break_duration || 300);
      }
    }
  }

  $effect(() => {
    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  });
</script>

<div class="min-h-screen bg-slate-50 flex flex-col">
  <div class="h-10 bg-white border-b border-slate-100 flex items-center justify-between px-4">
    <div class="flex items-center gap-3">
      <span class="text-sm font-medium text-slate-600">Session</span>
      <FloatingWindowToggle />
    </div>
    <WindowControls />
  </div>

  <div class="flex-1 flex p-6 gap-6">
    <aside class="w-48 flex-shrink-0">
      <Navigation {currentView} onNavigate={(v) => currentView = v} />
      
      <div class="mt-4">
        <DistractionBlockerStatus isActive={distractionBlocking} />
      </div>
    </aside>

    <main class="flex-1 flex gap-6">
      {#if currentView === 'focus' || currentView === 'break'}
        <div class="flex-1 flex flex-col items-center justify-center">
          <VisualTimerDial {progress} {totalSeconds} onScrub={handleScrub}>
            <div class="text-center">
              <p class="text-6xl font-light text-slate-800 tracking-tight">
                {formatTime(totalSeconds - elapsedSeconds)}
              </p>
              <p class="text-sm text-slate-500 mt-2">
                {currentView === 'focus' ? 'Focus Session' : 'Break Time'}
              </p>
            </div>
          </VisualTimerDial>

          <div class="mt-8">
            <TimerControls 
              {isPlaying} 
              onPlay={startTimer}
              onPause={pauseTimer}
              onStop={stopTimer}
              onReset={resetTimer}
            />
          </div>
        </div>

        <div class="w-80">
          {#if !isPlaying && elapsedSeconds > 0}
            <ReflectionInput bind:value={reflection} />
          {:else}
            <DoublePaneLayout refreshKey={sessionRefreshKey} />
          {/if}
        </div>
      {:else if currentView === 'analytics'}
        <div class="flex-1">
          <Charts />
        </div>
      {:else}
        <div class="flex-1 overflow-auto">
          <SettingsView onSettingsChange={handleSettingsChange} />
        </div>
      {/if}
    </main>
  </div>
</div>

<MindfulnessPrompt 
  isOpen={showMindfulness} 
  onComplete={beginSession}
/>

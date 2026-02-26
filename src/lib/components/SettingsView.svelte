<script lang="ts">
  import { Settings, Clock, Coffee } from 'lucide-svelte';
  import { getSettings, updateSettings, type Settings as SettingsType } from '$lib/db';
  import { onMount } from 'svelte';

  interface Props {
    onSettingsChange?: () => void;
  }

  let { onSettingsChange }: Props = $props();

  let settings = $state<SettingsType>({
    id: 1,
    focus_duration: 1500,
    break_duration: 300,
    long_break_duration: 900,
    sessions_until_long_break: 4,
    auto_start_breaks: false,
    auto_start_focus: false,
    mindfulness_prompt: true,
    sound_enabled: true
  });

  let loading = $state(true);
  let saving = $state(false);

  onMount(async () => {
    try {
      settings = await getSettings();
    } catch (e) {
      console.error('Failed to load settings:', e);
    } finally {
      loading = false;
    }
  });

  async function saveSettings() {
    saving = true;
    try {
      await updateSettings(settings);
      onSettingsChange?.();
    } catch (e) {
      console.error('Failed to save settings:', e);
    } finally {
      saving = false;
    }
  }

  function formatDuration(seconds: number): string {
    return Math.floor(seconds / 60) + ' min';
  }
</script>

<div class="h-full overflow-auto">
  <div class="flex items-center gap-3 mb-6">
    <div class="p-2 bg-teal-100 rounded-lg">
      <Settings size={24} class="text-teal-600" />
    </div>
    <h2 class="text-xl font-semibold text-slate-800">Settings</h2>
  </div>

  {#if loading}
    <div class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-500"></div>
    </div>
  {:else}
    <div class="space-y-8">
      <section>
        <div class="flex items-center gap-2 mb-4">
          <Clock size={18} class="text-slate-400" />
          <h3 class="text-sm font-semibold text-slate-600 uppercase tracking-wide">Timer Durations</h3>
        </div>
        
        <div class="bg-white rounded-xl border border-slate-100 p-4 space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
                <span class="text-teal-600 text-sm font-medium">F</span>
              </div>
              <div>
                <p class="text-sm font-medium text-slate-700">Focus Duration</p>
                <p class="text-xs text-slate-400">Length of focus sessions</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="300"
                max="3600"
                step="300"
                bind:value={settings.focus_duration}
                onchange={saveSettings}
                class="w-24 accent-teal-500"
              />
              <span class="text-sm text-slate-600 w-12 text-right">{formatDuration(settings.focus_duration)}</span>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Coffee size={14} class="text-blue-600" />
              </div>
              <div>
                <p class="text-sm font-medium text-slate-700">Short Break</p>
                <p class="text-xs text-slate-400">Length of short breaks</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="60"
                max="900"
                step="60"
                bind:value={settings.break_duration}
                onchange={saveSettings}
                class="w-24 accent-teal-500"
              />
              <span class="text-sm text-slate-600 w-12 text-right">{formatDuration(settings.break_duration)}</span>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span class="text-purple-600 text-sm font-medium">L</span>
              </div>
              <div>
                <p class="text-sm font-medium text-slate-700">Long Break</p>
                <p class="text-xs text-slate-400">Length of long breaks</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="600"
                max="1800"
                step="300"
                bind:value={settings.long_break_duration}
                onchange={saveSettings}
                class="w-24 accent-teal-500"
              />
              <span class="text-sm text-slate-600 w-12 text-right">{formatDuration(settings.long_break_duration)}</span>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-100">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                <span class="text-amber-600 text-sm font-medium">#</span>
              </div>
              <div>
                <p class="text-sm font-medium text-slate-700">Sessions Until Long Break</p>
                <p class="text-xs text-slate-400">Focus sessions before a long break</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input
                type="range"
                min="2"
                max="8"
                step="1"
                bind:value={settings.sessions_until_long_break}
                onchange={saveSettings}
                class="w-24 accent-teal-500"
              />
              <span class="text-sm text-slate-600 w-6 text-right">{settings.sessions_until_long_break}</span>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div class="flex items-center gap-2 mb-4">
          <Clock size={18} class="text-slate-400" />
          <h3 class="text-sm font-semibold text-slate-600 uppercase tracking-wide">Automation</h3>
        </div>
        
        <div class="bg-white rounded-xl border border-slate-100 p-4 space-y-4">
          <label class="flex items-center justify-between cursor-pointer">
            <div>
              <p class="text-sm font-medium text-slate-700">Auto-start Breaks</p>
              <p class="text-xs text-slate-400">Automatically start breaks after focus</p>
            </div>
            <button
              onclick={async () => { settings.auto_start_breaks = !settings.auto_start_breaks; await saveSettings(); }}
              class="relative w-11 h-6 rounded-full transition-colors {settings.auto_start_breaks ? 'bg-teal-500' : 'bg-slate-200'}"
            >
              <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform {settings.auto_start_breaks ? 'translate-x-5' : ''}"></span>
            </button>
          </label>

          <label class="flex items-center justify-between cursor-pointer">
            <div>
              <p class="text-sm font-medium text-slate-700">Auto-start Focus</p>
              <p class="text-xs text-slate-400">Automatically start focus after breaks</p>
            </div>
            <button
              onclick={async () => { settings.auto_start_focus = !settings.auto_start_focus; await saveSettings(); }}
              class="relative w-11 h-6 rounded-full transition-colors {settings.auto_start_focus ? 'bg-teal-500' : 'bg-slate-200'}"
            >
              <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform {settings.auto_start_focus ? 'translate-x-5' : ''}"></span>
            </button>
          </label>
        </div>
      </section>

      <section>
        <div class="flex items-center gap-2 mb-4">
          <Settings size={18} class="text-slate-400" />
          <h3 class="text-sm font-semibold text-slate-600 uppercase tracking-wide">Notifications</h3>
        </div>
        
        <div class="bg-white rounded-xl border border-slate-100 p-4 space-y-4">
          <label class="flex items-center justify-between cursor-pointer">
            <div>
              <p class="text-sm font-medium text-slate-700">Mindfulness Prompt</p>
              <p class="text-xs text-slate-400">Show prompt before starting focus</p>
            </div>
            <button
              onclick={async () => { settings.mindfulness_prompt = !settings.mindfulness_prompt; await saveSettings(); }}
              class="relative w-11 h-6 rounded-full transition-colors {settings.mindfulness_prompt ? 'bg-teal-500' : 'bg-slate-200'}"
            >
              <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform {settings.mindfulness_prompt ? 'translate-x-5' : ''}"></span>
            </button>
          </label>

          <label class="flex items-center justify-between cursor-pointer">
            <div>
              <p class="text-sm font-medium text-slate-700">Sound Enabled</p>
              <p class="text-xs text-slate-400">Play sound when timer ends</p>
            </div>
            <button
              onclick={async () => { settings.sound_enabled = !settings.sound_enabled; await saveSettings(); }}
              class="relative w-11 h-6 rounded-full transition-colors {settings.sound_enabled ? 'bg-teal-500' : 'bg-slate-200'}"
            >
              <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform {settings.sound_enabled ? 'translate-x-5' : ''}"></span>
            </button>
          </label>
        </div>
      </section>
    </div>
  {/if}
</div>

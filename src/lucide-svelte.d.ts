declare module 'lucide-svelte' {
  import type { ComponentType, SvelteComponent } from 'svelte';
  
  interface LucideIconProps {
    size?: number | string;
    color?: string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
    class?: string;
  }

  export const Target: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Coffee: ComponentType<SvelteComponent<LucideIconProps>>;
  export const BarChart3: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Settings: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Wind: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Lightbulb: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Calendar: ComponentType<SvelteComponent<LucideIconProps>>;
  export const FileText: ComponentType<SvelteComponent<LucideIconProps>>;
  export const ScrollText: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Shield: ComponentType<SvelteComponent<LucideIconProps>>;
  export const ShieldCheck: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Minus: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Square: ComponentType<SvelteComponent<LucideIconProps>>;
  export const X: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Maximize2: ComponentType<SvelteComponent<LucideIconProps>>;
  export const TrendingUp: ComponentType<SvelteComponent<LucideIconProps>>;
  export const PieChart: ComponentType<SvelteComponent<LucideIconProps>>;
  export const Clock: ComponentType<SvelteComponent<LucideIconProps>>;
}

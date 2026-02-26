# SVG Requirements for Session App

This document outlines the SVG assets required for the "Session" time tracking app. The design should follow a minimalist, calming aesthetic as per the PRD.

## 1. Navigation & Layout Icons
- **Focus Icon**: Icon representing target/concentration (e.g., crosshair or target).
- **Break Icon**: Icon representing rest/relaxation (e.g., coffee cup or leaf).
- **Analytics Icon**: Icon representing charts/data (e.g., bar chart or line graph).
- **Settings Icon**: Gear or cogwheel for application settings.
- **Calendar Icon**: For the planning pane in Double Pane Mode.
- **Notes Icon**: For the notes pane in Double Pane Mode.
- **Summary Icon**: For the summary view.

## 2. Timer & Controls
- **Play Icon**: Triangle pointing right.
- **Pause Icon**: Two vertical bars.
- **Stop/Square Icon**: Square shape.
- **Visual Timer Scrubbing Dial**: A circular SVG element that can be rotated (clockwise for focus, counter-clockwise for rest). Needs to handle pointer events for dragging.
- **Reset Icon**: Circular arrow or refresh icon.

## 3. Mindfulness & Feedback
- **Breath Icon**: Lungs or air/breath symbol for mindfulness prompts.
- **Reflection Icon**: Lightbulb or speech bubble for logging reflections.

## 4. Status & Integrations
- **Slack Icon**: For automatic Slack status integration.
- **Calendar/Apple Icon**: For Apple Calendar integration.
- **Block Indicator**: Shield or lock icon indicating that distraction blocking is active.
- **Floating Window Icon**: Picture-in-picture or window control icon.

## 5. Analytics & Reporting
- **Bar Chart**: For daily/monthly trends.
- **Pie Chart**: For task categorization/billable hours.
- **Clock Icon**: For tracking time.

## 6. UI Elements
- **Minimize Window**: Horizontal line (macOS style).
- **Maximize Window**: Full screen or + icon.
- **Close Window**: X icon.
- **Menu Bar Icon**: Simple timer or circle icon for the system tray.

---

## SVG Placeholder Locations

The following is a list of files and locations where SVG placeholders are required:

1.  **`src/lib/components/TimerControls.svelte`**:
    -   Play Button
    -   Pause Button
    -   Stop Button
    -   Reset Button

2.  **`src/lib/components/VisualTimerDial.svelte`**:
    -   Circular Dial Background
    -   Scrubbing Handle/Knob

3.  **`src/lib/components/Navigation.svelte`**:
    -   Focus View Icon
    -   Break View Icon
    -   Analytics View Icon
    -   Settings View Icon

4.  **`src/lib/components/MindfulnessPrompt.svelte`**:
    -   Breath Icon (Animation capable)

5.  **`src/lib/components/ReflectionInput.svelte`**:
    -   Reflection Icon

6.  **`src/lib/components/DoublePaneLayout.svelte`**:
    -   Calendar Icon (Left Pane)
    -   Notes Icon (Middle Pane)
    -   Summary Icon (Right Pane)

7.  **`src/lib/components/DistractionBlockerStatus.svelte`**:
    -   Shield/Lock Icon (Active/Inactive state)

8.  **`src/lib/components/Analytics/Charts.svelte`**:
    -   Bar Chart SVG structure
    -   Pie Chart SVG structure

9.  **`src/lib/components/WindowControls.svelte`** (Custom Titlebar):
    -   Minimize
    -   Maximize
    -   Close

10. **`src-tauri/icons/`**:
    -   App Icon (icns, ico, pngs) - *Note: These are usually binary files, but for design placeholders we assume vector sources.*

11. **Menu Bar/Tray**:
    -   Tray Icon (16x16, 32x32 variants)


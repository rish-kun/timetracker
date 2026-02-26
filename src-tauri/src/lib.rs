use sysinfo::System;
use tauri::{
    image::Image,
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager,
};

#[tauri::command]
fn block_apps(blocked_apps: Vec<String>) -> Vec<String> {
    let mut system = System::new_all();
    system.refresh_all();

    let mut killed: Vec<String> = Vec::new();

    for (_pid, process) in system.processes() {
        let process_name = process.name().to_string_lossy().to_lowercase();

        for blocked in &blocked_apps {
            let blocked_lower = blocked.to_lowercase();
            if process_name.contains(&blocked_lower) {
                if process.kill() {
                    killed.push(blocked.clone());
                }
            }
        }
    }

    killed
}

#[tauri::command]
fn get_system_time() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs()
}

#[tauri::command]
async fn toggle_floating_window(app: tauri::AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Failed to get main window")?;

    let is_always_on_top = window
        .is_always_on_top()
        .map_err(|e| e.to_string())?;

    if is_always_on_top {
        window.set_always_on_top(false).map_err(|e| e.to_string())?;
        window
            .set_size(tauri::LogicalSize::new(800.0, 600.0))
            .map_err(|e| e.to_string())?;
    } else {
        window.set_always_on_top(true).map_err(|e| e.to_string())?;
        window
            .set_size(tauri::LogicalSize::new(200.0, 200.0))
            .map_err(|e| e.to_string())?;
    }

    Ok(())
}

#[tauri::command]
async fn is_floating_window(app: tauri::AppHandle) -> Result<bool, String> {
    let window = app
        .get_webview_window("main")
        .ok_or("Failed to get main window")?;

    window.is_always_on_top().map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            block_apps,
            get_system_time,
            toggle_floating_window,
            is_floating_window
        ])
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();
            window.set_title("Session").ok();

            let show_item = MenuItem::with_id(app, "show", "Show Session", true, None::<&str>)?;
            let start_focus_item =
                MenuItem::with_id(app, "start_focus", "Start Focus", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&show_item, &start_focus_item, &quit_item])?;

            let icon = Image::from_path("icons/32x32.png")
                .unwrap_or_else(|_| Image::from_bytes(include_bytes!("../icons/32x32.png")).unwrap());

            let _tray = TrayIconBuilder::new()
                .icon(icon)
                .menu(&menu)
                .tooltip("Session")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(window) = app.get_webview_window("main") {
                            window.show().ok();
                            window.set_focus().ok();
                        }
                    }
                    "start_focus" => {
                        println!("Start Focus clicked");
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            window.show().ok();
                            window.set_focus().ok();
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

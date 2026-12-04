use std::sync::Mutex;
use tauri::{State, Window};

#[derive(Default)]
pub struct PreviousWindowState {
    pub last_hwnd: Mutex<Option<isize>>,
}

/// Armazena `fg_val` caso seja um handle válido e diferente da própria janela do Toolbox.
pub fn store_hwnd_if_valid(state: &PreviousWindowState, fg_val: isize, self_hwnd: Option<isize>) -> bool {
    if fg_val == 0 || Some(fg_val) == self_hwnd {
        return false;
    }
    if let Ok(mut guard) = state.last_hwnd.lock() {
        *guard = Some(fg_val);
        return true;
    }
    false
}

#[cfg(target_os = "windows")]
pub fn capture_foreground_window(state: &PreviousWindowState, self_hwnd: Option<isize>) {
    use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;

    let fg = unsafe { GetForegroundWindow() };
    let fg_val = fg.0 as isize;
    store_hwnd_if_valid(state, fg_val, self_hwnd);
}

#[cfg(not(target_os = "windows"))]
pub fn capture_foreground_window(_state: &PreviousWindowState, _self_hwnd: Option<isize>) {}

#[tauri::command]
pub fn restore_previous_window_or_minimize(
    restore_focus: bool,
    window: Window,
    state: State<'_, PreviousWindowState>,
) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::WindowsAndMessaging::{
            IsWindow, IsWindowVisible, SetForegroundWindow,
        };

        let target_hwnd = state.last_hwnd.lock().ok().and_then(|g| *g);

        if restore_focus {
            if let Some(raw_hwnd) = target_hwnd {
                let hwnd = HWND(raw_hwnd as *mut core::ffi::c_void);
                unsafe {
                    if IsWindow(hwnd).as_bool() && IsWindowVisible(hwnd).as_bool() {
                        let _ = SetForegroundWindow(hwnd);
                    }
                }
            }
        }

        let _ = window.minimize();
        return Ok(());
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (restore_focus, state);
        window.minimize().map_err(|e| e.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_store_hwnd_ignores_zero_and_self_hwnd() {
        let state = PreviousWindowState::default();
        assert!(!store_hwnd_if_valid(&state, 0, Some(100)));
        assert_eq!(*state.last_hwnd.lock().unwrap(), None);

        assert!(store_hwnd_if_valid(&state, 4242, Some(100)));
        assert_eq!(*state.last_hwnd.lock().unwrap(), Some(4242));

        // Pressionar Ctrl+Space com o próprio Toolbox em foco não deve sobrescrever 4242
        assert!(!store_hwnd_if_valid(&state, 100, Some(100)));
        assert_eq!(*state.last_hwnd.lock().unwrap(), Some(4242));
    }
}

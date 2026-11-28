(function () {
    const extUrl = chrome.runtime.getURL('');
    const stylesUrl = chrome.runtime.getURL('pc2-styles.css');

    const baseConfig = typeof PC2_DEFAULT_CONFIG !== 'undefined'
        ? PC2_DEFAULT_CONFIG
        : { pc2_enabled: true };
    const defaults = { ...baseConfig };
    if (Array.isArray(defaults.pc2_sound_library)) {
        defaults.pc2_sound_library = JSON.stringify(defaults.pc2_sound_library);
    }

    function withRoot(fn) {
        if (document.documentElement) {
            fn(document.documentElement);
            return;
        }
        const observer = new MutationObserver(() => {
            if (document.documentElement) {
                observer.disconnect();
                fn(document.documentElement);
            }
        });
        observer.observe(document, { childList: true });
    }

    function isEnabledValue(value) {
        return value === true || value === 'true';
    }

    function applyEnvAttributes(root, config) {
        root.setAttribute('data-pc2-ext-url', extUrl);
        root.setAttribute('data-pc2-styles-url', stylesUrl);
        root.setAttribute('data-pc2-pdf-theme', config.pc2_pdf_theme || 'clean');
        root.setAttribute('data-pc2-custom-print-css', config.pc2_custom_print_css || '');
        root.setAttribute('data-pc2-sounds-enabled', config.pc2_sounds_enabled !== false ? 'true' : 'false');
        root.setAttribute('data-pc2-sound-library', config.pc2_sound_library || '[]');
        // Set data-pc2-enabled last so all other settings are ready before MAIN-world observers fire
        root.setAttribute('data-pc2-enabled', isEnabledValue(config.pc2_enabled) ? 'true' : 'false');
    }

    function syncEnvFromStorage() {
        chrome.storage.local.get(defaults, (result) => {
            // Fail closed if storage cannot be read so Codeforces is never overwritten unexpectedly
            const config = (!chrome.runtime.lastError && result)
                ? result
                : { ...defaults, pc2_enabled: false };
            withRoot((root) => applyEnvAttributes(root, config));
        });
    }

    // Bridge ALL storage settings that MAIN-world scripts need to read.
    // MAIN world has no chrome.* APIs, so we pass values via data attributes.
    syncEnvFromStorage();

    // Re-sync when restored from browser Back/Forward cache (document_start does not re-run)
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            syncEnvFromStorage();
        }
    });

    // Listen for live updates from Options page to apply without refresh
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'local') return;

        withRoot((root) => {
            if (changes.pc2_enabled) {
                root.setAttribute('data-pc2-enabled', isEnabledValue(changes.pc2_enabled.newValue) ? 'true' : 'false');
            }
            if (changes.pc2_pdf_theme) {
                root.setAttribute('data-pc2-pdf-theme', changes.pc2_pdf_theme.newValue || 'clean');
            }
            if (changes.pc2_custom_print_css) {
                root.setAttribute('data-pc2-custom-print-css', changes.pc2_custom_print_css.newValue || '');
            }
            if (changes.pc2_sounds_enabled) {
                root.setAttribute('data-pc2-sounds-enabled', changes.pc2_sounds_enabled.newValue !== false ? 'true' : 'false');
            }
            if (changes.pc2_sound_library) {
                root.setAttribute('data-pc2-sound-library', changes.pc2_sound_library.newValue || '[]');
            }
        });
    });
})();

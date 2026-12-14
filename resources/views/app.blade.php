<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to restore saved ATS theme (per-user DB prefs when signed in, Regular UI by default) before first paint --}}
        <script>
            (function() {
                try {
                    const root = document.documentElement;
                    const authUserId = @json(auth()->id());
                    const userPrefs = @json(auth()->user()?->ui_preferences);

                    let mode = 'light';
                    let accent = 'sapphire';
                    let glassMode = 'off';
                    let custom = null;

                    if (authUserId !== null) {
                        mode = (userPrefs && userPrefs.mode) || 'light';
                        accent = (userPrefs && userPrefs.accent) || 'sapphire';
                        glassMode = userPrefs && userPrefs.glass_mode === true ? 'on' : 'off';
                        custom = (userPrefs && userPrefs.custom_colors) || null;

                        window.localStorage.setItem('ats_theme_user_id', String(authUserId));
                        window.localStorage.setItem('ats_theme_mode', mode);
                        window.localStorage.setItem('ats_theme_accent', accent);
                        window.localStorage.setItem('ats_glass_mode', glassMode);
                        if (custom) {
                            window.localStorage.setItem('ats_theme_custom', JSON.stringify(custom));
                        }
                    } else {
                        mode = window.localStorage.getItem('ats_theme_mode') || '{{ $appearance ?? "light" }}';
                        accent = window.localStorage.getItem('ats_theme_accent') || 'sapphire';
                        glassMode = window.localStorage.getItem('ats_glass_mode') === 'on' ? 'on' : 'off';
                    }

                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    root.classList.remove('dark', 'amoled');
                    if (mode === 'amoled') {
                        root.classList.add('dark', 'amoled');
                    } else if (mode === 'dark' || (mode === 'system' && prefersDark)) {
                        root.classList.add('dark');
                    }

                    const presets = {
                        sapphire: { accent: '#2563EB', sidebar: '#0B1221', pill: '#38BDF8' },
                        emerald: { accent: '#10B981', sidebar: '#0A1412', pill: '#34D399' },
                        violet: { accent: '#6366F1', sidebar: '#11101D', pill: '#A5B4FC' },
                        teal: { accent: '#0D9488', sidebar: '#0B1A1F', pill: '#2DD4BF' },
                        coral: { accent: '#F43F5E', sidebar: '#141218', pill: '#FB7185' },
                        gold: { accent: '#D97706', sidebar: '#121110', pill: '#FBBF24' },
                    };

                    let palette = presets[accent] || presets.sapphire;
                    if (accent === 'custom') {
                        const parsed = custom || (function () {
                            const raw = window.localStorage.getItem('ats_theme_custom');
                            return raw ? JSON.parse(raw) : null;
                        })();
                        if (parsed) {
                            palette = {
                                accent: parsed.accent || presets.sapphire.accent,
                                sidebar: parsed.sidebar || presets.sapphire.sidebar,
                                pill: parsed.pill || presets.sapphire.pill,
                            };
                        }
                    }

                    root.dataset.atsAccent = accent;
                    root.dataset.glassMode = glassMode;
                    root.style.setProperty('--ats-accent', palette.accent);
                    root.style.setProperty('--ats-accent-pill', palette.pill);
                    root.style.setProperty('--ats-sidebar-bg', mode === 'amoled' ? '#000000' : palette.sidebar);
                } catch (e) {}
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }

            html.amoled {
                background-color: #000000;
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>

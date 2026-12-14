export type UserUiPreferences = {
    mode?: 'light' | 'dark' | 'amoled' | 'system';
    accent?:
        | 'sapphire'
        | 'emerald'
        | 'violet'
        | 'coral'
        | 'teal'
        | 'gold'
        | 'custom';
    glass_mode?: boolean;
    custom_colors?: {
        accent: string;
        sidebar: string;
        pill: string;
    };
};

export type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    ui_preferences?: UserUiPreferences | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

const AVATAR_OPTIONS = [
    { id: 'supercar', label: '🏎️ Supercar', icon: '🏎️' },
    { id: 'speedboat', label: '🚤 Speedboat', icon: '🚤' },
    { id: 'motorcycle', label: '🏍️ Moto', icon: '🏍️' },
    { id: 'formula', label: '🏁 Formula', icon: '🏁' },
    { id: 'aircraft', label: '✈️ Jet', icon: '✈️' },
    { id: 'spaceship', label: '🚀 Starship', icon: '🚀' }
];

const AVATAR_COLORS = ['#00F0FF', '#A855F7', '#3B82F6', '#FF6B00', '#10B981', '#FACC15'];

let supabaseInstance = null;
let loadPromise = null;

export function getAvatarIcon(avatarId) {
    const found = AVATAR_OPTIONS.find((a) => a.id === avatarId);
    return found ? found.icon : '🏎️';
}

export { AVATAR_OPTIONS, AVATAR_COLORS };

export function isConfigured() {
    return typeof window.isTypeStormSupabaseConfigured === 'function' && window.isTypeStormSupabaseConfigured();
}

export async function getSupabase() {
    if (!isConfigured()) return null;
    if (supabaseInstance) return supabaseInstance;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
        const cfg = window.TYPESTORM_SUPABASE_CONFIG;
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
        supabaseInstance = createClient(cfg.url, cfg.anonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true
            }
        });
        return supabaseInstance;
    })();

    return loadPromise;
}

export async function getCurrentUserAndProfile() {
    const sb = await getSupabase();
    if (!sb) return { user: null, profile: null };

    const { data: sessionData, error: sessionErr } = await sb.auth.getSession();
    if (sessionErr || !sessionData?.session?.user) {
        return { user: null, profile: null };
    }

    const user = sessionData.session.user;
    const { data: profile } = await sb
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

    return { user, profile: profile || null };
}

export async function registerRacer({ email, password, username, avatarId, avatarColor }) {
    const sb = await getSupabase();
    if (!sb) throw new Error('Supabase is not configured yet.');

    const cleanUsername = String(username || '').trim().replace(/\s+/g, ' ');
    if (cleanUsername.length < 2 || cleanUsername.length > 24) {
        throw new Error('Username must be between 2 and 24 characters.');
    }

    // Check username availability via SQL helper
    const { data: available, error: availErr } = await sb.rpc('is_username_available', {
        p_username: cleanUsername
    });
    if (availErr) throw availErr;
    if (!available) {
        throw new Error(`Username "${cleanUsername}" is already taken. Please pick another.`);
    }

    const { data: authData, error: signUpErr } = await sb.auth.signUp({
        email: String(email || '').trim(),
        password
    });
    if (signUpErr) throw signUpErr;

    const user = authData?.user;
    if (!user) {
        throw new Error('Account created — please check your email to verify before signing in.');
    }
    if (!authData.session) {
        throw new Error('Registration pending email confirmation. Confirm your email, then log in.');
    }

    const { data: profile, error: profErr } = await sb
        .from('profiles')
        .insert({
            id: user.id,
            username: cleanUsername,
            avatar_id: avatarId || 'supercar',
            avatar_color: avatarColor || '#00F0FF'
        })
        .select()
        .single();

    if (profErr) {
        if (profErr.code === '23505') {
            throw new Error(`Username "${cleanUsername}" is already registered.`);
        }
        throw profErr;
    }

    return { user, profile };
}

export async function loginRacer({ email, password }) {
    const sb = await getSupabase();
    if (!sb) throw new Error('Supabase is not configured yet.');

    const { data, error } = await sb.auth.signInWithPassword({
        email: String(email || '').trim(),
        password
    });
    if (error) throw error;

    const { data: profile } = await sb
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

    return { user: data.user, profile: profile || null };
}

export async function signOutRacer() {
    const sb = await getSupabase();
    if (!sb) return;
    await sb.auth.signOut();
}

export async function submitGlobalRaceScore(payload) {
    const sb = await getSupabase();
    if (!sb) return null;

    const { data: sessionData } = await sb.auth.getSession();
    if (!sessionData?.session?.user) return null;

    const category = payload.mode === 'free' ? 'free' : 'timed';
    const durationSeconds = category === 'free' ? 0 : Number(payload.duration) || 60;

    const { data, error } = await sb.rpc('submit_race_score', {
        p_category: category,
        p_duration_seconds: durationSeconds,
        p_vehicle_id: payload.vehicleId || 'supercar',
        p_wpm: Math.round(Number(payload.wpm) || 0),
        p_accuracy: Math.round((Number(payload.accuracy) || 0) * 10) / 10,
        p_time_taken_seconds: Math.max(0, Math.round(Number(payload.timeTaken) || 0))
    });

    if (error) throw error;
    return data;
}

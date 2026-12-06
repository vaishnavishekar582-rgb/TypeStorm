/**
 * Public Supabase client configuration for TypeStorm Global Leaderboard.
 * Safe for static GitHub Pages deployment: ONLY use your public Project URL
 * and public "anon" key here. NEVER put your "service_role" secret key in frontend code.
 */
window.TYPESTORM_SUPABASE_CONFIG = {
    url: '',
    anonKey: ''
};

window.isTypeStormSupabaseConfigured = function () {
    var cfg = window.TYPESTORM_SUPABASE_CONFIG || {};
    return Boolean(
        cfg.url &&
        cfg.anonKey &&
        cfg.url.indexOf('https://') === 0 &&
        cfg.url.indexOf('YOUR_PROJECT_REF') === -1
    );
};

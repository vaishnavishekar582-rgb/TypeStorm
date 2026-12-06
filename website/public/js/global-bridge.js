import { isConfigured, submitGlobalRaceScore, getCurrentUserAndProfile } from './global-auth.js';

window.addEventListener('typestorm:raceCompleted', async (event) => {
    const payload = event?.detail;
    if (!payload || !isConfigured()) return;

    const statusBanner = document.getElementById('results-save-status');

    try {
        const { user } = await getCurrentUserAndProfile();
        if (!user) return;

        const result = await submitGlobalRaceScore(payload);
        if (!result) return;

        try {
            sessionStorage.setItem('typestorm_global_celebration', JSON.stringify(result));
        } catch (e) {}

        if (statusBanner) {
            const rankText = result.global_rank ? `Global Rank #${result.global_rank}` : 'Unranked (<90% acc)';
            const pbText = result.is_new_global_pb
                ? ' • New Global Personal Best!'
                : result.is_new_category_pb
                    ? ' • New Category Personal Best!'
                    : '';
            statusBanner.textContent = `${statusBanner.textContent} | Synced to Global Leaderboard (${rankText}${pbText})`;
        }

        if (result.is_new_global_pb || result.is_new_category_pb) {
            const pbBadge = document.getElementById('results-pb-badge');
            if (pbBadge) {
                pbBadge.classList.remove('hidden');
                pbBadge.textContent = result.global_rank
                    ? `⚡ New Personal Best • Global Rank #${result.global_rank}!`
                    : '⚡ New Category Personal Best!';
            }
        }
    } catch (err) {
        if (statusBanner) {
            statusBanner.textContent = `${statusBanner.textContent} (Global sync skipped: ${err.message})`;
        }
    }
});

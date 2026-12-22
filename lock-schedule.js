// Külső JSON alapú időzített zárolásfigyelő
// A lock-schedule.json fájlt percenként frissíti gyorsítótár nélkül.
(function () {
    const JSON_URL = 'lock-schedule.json';
    let cachedRules = [];

    function parseScheduleDate(value) {
        if (!value) return null;
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? null : d;
    }

    function formatHuDateTime(date) {
        return new Intl.DateTimeFormat('hu-HU', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }

    function getActiveLockRule(now) {
        const nowMs = now.getTime();
        for (const rule of cachedRules) {
            if (!rule || rule.enabled === false) continue;
            const startDate = parseScheduleDate(rule.start);
            if (!startDate) continue;
            const endDate = parseScheduleDate(rule.end);

            const afterStart = nowMs >= startDate.getTime();
            const beforeEnd = endDate ? nowMs <= endDate.getTime() : true;

            if (afterStart && beforeEnd) {
                return rule;
            }
        }
        return null;
    }

    async function refreshRules() {
        try {
            const response = await fetch(`${JSON_URL}?t=${Date.now()}`, {
                cache: 'no-store'
            });
            if (!response.ok) return cachedRules;
            const data = await response.json();
            if (Array.isArray(data)) {
                cachedRules = data;
            }
        } catch (_) {
            // Hálózati hiba esetén a legutóbbi betöltött szabály marad érvényben
        }
        return cachedRules;
    }

    window.SteveLockEngine = {
        async sync() {
            await refreshRules();
            return this.check(new Date());
        },
        check(now = new Date()) {
            const activeRule = getActiveLockRule(now);
            return {
                locked: Boolean(activeRule),
                rule: activeRule,
                clockText: 'Pontos idő: ' + formatHuDateTime(now)
            };
        }
    };
})();

// Időzített zárolási szabályok (ÉÉÉÉ-HH-NNTÓÓ:PP)
// end: null esetén határozatlanul zárva marad a start után.
window.STEVE_LOCK_SCHEDULE = [
    {
        enabled: false,
        start: '2026-12-25T00:00',
        end: '2026-12-25T23:59',
        badge: 'Időzített zárolás',
        message: 'Az Apple újdonságok szekció a megadott időpontban zárolva van.'
    }
];

(function () {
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
        const list = Array.isArray(window.STEVE_LOCK_SCHEDULE) ? window.STEVE_LOCK_SCHEDULE : [];
        const nowMs = now.getTime();

        for (const rule of list) {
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

    window.SteveLockEngine = {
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

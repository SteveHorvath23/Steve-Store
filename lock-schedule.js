(function () {
    const JSON_URL = 'lock-schedule.json';
    const FETCH_INTERVAL_MS = 5000;
    let cachedRules = [];
    let lastFetchTime = 0;
    let isFetching = false;

    function parseScheduleDate(value) {
        if (!value || typeof value !== 'string') return null;
        const match = value.trim().match(
            /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/
        );
        if (match) {
            const year = Number(match[1]);
            const month = Number(match[2]) - 1;
            const day = Number(match[3]);
            const hour = Number(match[4]);
            const minute = Number(match[5]);
            const second = match[6] ? Number(match[6]) : 0;
            const localDate = new Date(year, month, day, hour, minute, second, 0);
            return Number.isNaN(localDate.getTime()) ? null : localDate;
        }
        const fallback = new Date(value);
        return Number.isNaN(fallback.getTime()) ? null : fallback;
    }

    function formatHuDateTime(date) {
        return new Intl.DateTimeFormat('hu-HU', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(date);
    }

    function normalizeMessages(rule) {
        if (!rule) return [];
        if (Array.isArray(rule.messages) && rule.messages.length > 0) {
            return rule.messages
                .map((item, idx) => {
                    if (typeof item === 'string') {
                        return {
                            text: item,
                            size: idx === 0
                                ? (rule.titleSize || '22px')
                                : (rule.bodySize || '14px'),
                            isLead: idx === 0
                        };
                    }
                    if (item && typeof item === 'object') {
                        return {
                            text: String(item.text || ''),
                            size: item.size || (idx === 0
                                ? (rule.titleSize || '22px')
                                : (rule.bodySize || '14px')),
                            isLead: idx === 0
                        };
                    }
                    return null;
                })
                .filter(entry => entry && entry.text.trim() !== '');
        }

        if (typeof rule.message === 'string' && rule.message.trim() !== '') {
            return [{
                text: rule.message,
                size: rule.titleSize || '16px',
                isLead: true
            }];
        }

        return [];
    }

    function getActiveLockRule(now) {
        const nowMs = now.getTime();
        for (const rule of cachedRules) {
            if (!rule || rule.enabled !== true) continue;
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

    async function refreshRules(force = false) {
        const nowMs = Date.now();
        if (isFetching) return cachedRules;
        if (!force && nowMs - lastFetchTime < FETCH_INTERVAL_MS) {
            return cachedRules;
        }

        isFetching = true;
        try {
            const response = await fetch(`${JSON_URL}?t=${nowMs}`, {
                cache: 'no-store',
                headers: { 'Cache-Control': 'no-cache' }
            });
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    cachedRules = data;
                }
            }
        } catch (_) {
            // Hálózati hiba esetén az előző szabályok maradnak érvényben
        } finally {
            lastFetchTime = Date.now();
            isFetching = false;
        }
        return cachedRules;
    }

    window.SteveLockEngine = {
        refreshRules,
        check(now = new Date()) {
            const activeRule = getActiveLockRule(now);
            return {
                locked: Boolean(activeRule),
                rule: activeRule,
                lines: normalizeMessages(activeRule),
                clockText: 'Pontos idő: ' + formatHuDateTime(now)
            };
        },
        async sync(now = new Date(), force = false) {
            await refreshRules(force);
            return this.check(now);
        }
    };
})();

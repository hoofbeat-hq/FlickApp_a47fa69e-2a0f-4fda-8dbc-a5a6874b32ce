/* Shared, framework-free data helpers for FlickApp. */
(function (root, factory) {
    const api = factory();
    if (typeof module === "object" && module.exports) module.exports = api;
    root.FlickAppCore = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
    function createId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function todayIso() {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 10);
    }

    function daysUntil(dateStr, from = new Date()) {
        const today = new Date(from);
        today.setHours(0, 0, 0, 0);
        const date = new Date(dateStr + "T00:00:00");
        if (Number.isNaN(date.getTime())) return NaN;
        return Math.round((date - today) / 86400000);
    }

    function daysSince(iso, from = new Date()) {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return NaN;
        date.setHours(0, 0, 0, 0);
        const today = new Date(from);
        today.setHours(0, 0, 0, 0);
        return Math.round((today - date) / 86400000);
    }

    function toLocalDateIso(iso) {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return "";
        return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }

    function normalizeHorse(raw) {
        if (Array.isArray(raw)) return { history: raw, settings: {} };
        if (raw && typeof raw === "object") {
            return {
                history: Array.isArray(raw.history) ? raw.history : [],
                settings: raw.settings && typeof raw.settings === "object" ? raw.settings : {}
            };
        }
        return { history: [], settings: {} };
    }

    function normalizeGoats(raw) {
        const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        const entries = Array.isArray(source.entries)
            ? source.entries.filter((entry) => entry && typeof entry === "object").map((entry) => {
                const normalized = { ...entry };
                if (!normalized.id) normalized.id = createId();
                if (!Array.isArray(normalized.goats)) normalized.goats = [];
                if (normalized.type === "fecal" && !Array.isArray(normalized.results)) normalized.results = [];
                return normalized;
            })
            : [];
        const planned = Array.isArray(source.planned)
            ? source.planned.filter((item) => item && typeof item === "object").map((item) => ({
                ...item,
                id: item.id || createId()
            }))
            : [];
        return {
            entries,
            planned,
            settings: source.settings && typeof source.settings === "object" ? source.settings : {}
        };
    }

    function mergeUnique(primary, secondary, key) {
        const seen = new Set(primary.map(key));
        return primary.concat(secondary.filter((item) => {
            const itemKey = key(item);
            if (seen.has(itemKey)) return false;
            seen.add(itemKey);
            return true;
        }));
    }

    function upsertItem(items, item, idKey = "id") {
        const index = items.findIndex((candidate) => candidate[idKey] === item[idKey]);
        if (index === -1) return items.concat(item);
        const copy = items.slice();
        copy[index] = item;
        return copy;
    }

    function removeItem(items, id, idKey = "id") {
        return items.filter((item) => item[idKey] !== id);
    }

    return {
        version: "1.10",
        createId,
        todayIso,
        daysUntil,
        daysSince,
        toLocalDateIso,
        normalizeHorse,
        normalizeGoats,
        mergeUnique,
        upsertItem,
        removeItem
    };
});

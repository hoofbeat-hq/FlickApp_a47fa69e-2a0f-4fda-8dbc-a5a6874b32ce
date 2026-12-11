/* goats.js – Bibber & Brittje: dierenarts, mestonderzoek en planning.
 *
 * De geitengegevens staan in een EIGEN bestand in Google Drive (flickgoats.json),
 * los van de gegevens van Flicka (flickapp.json).
 * Dit bestand moet vóór app.js geladen worden. Het gebruikt:
 *   - DriveSync   (drive-sync.js)
 *   - window.FlickApp (gemaakt in app.js): taal, sync-status, openstaande wijzigingen
 */
document.addEventListener("DOMContentLoaded", () => {
    const GOAT_FILE = "flickgoats.json";
    const GOATS = ["Bibber", "Brittje"];
    // Uitslag mestonderzoek: pas deze lijst aan als jouw labuitslag andere waarden heeft
    const PARAMS = [
        { key: "strongyles", unit: "EPG" },
        { key: "coccidia", unit: "OPG" },
        { key: "nematodirus", unit: "EPG" },
        { key: "tapeworm", unit: "EPG" }
    ];
    const KIND_ICON = { vet: "🩺", fecal: "🧪", other: "📌" };

    const I18N = {
        nl: {
            statsTitle: "Status",
            yearTitle: "Dit jaar",
            statVet: "Dierenarts",
            statFecal: "Mest",
            statPlanned: "Gepland",
            statTotal: "Totaal",
            unitDays: "d",
            upcomingTitle: "Gepland",
            upcomingEmpty: "Niets gepland.",
            dueToday: "vandaag",
            dueTomorrow: "morgen",
            dueIn: (n) => `over ${n} dagen`,
            overdue: (n) => (n === 1 ? "1 dag te laat" : `${n} dagen te laat`),
            doneTitle: "Afgerond",
            tabVet: "🩺 Dierenarts",
            tabFecal: "🧪 Mest",
            tabPlan: "📅 Plannen",
            which: "Welke geiten",
            date: "Datum",
            noteVet: "Wat is er gebeurd? (optioneel)",
            notePhVet: "bv. controle, klauwen bekeken, wond behandeld...",
            noteFecal: "Opmerkingen (optioneel)",
            notePhFecal: "bv. advies van de dierenarts, wel of niet ontwormen...",
            notePlan: "Omschrijving",
            notePhPlan: "bv. nieuw mestonderzoek na het ontwormen",
            figures: "Uitslag mengstaal",
            mixedSample: "Mengstaal",
            params: {
                strongyles: "Strongyliden",
                coccidia: "Coccidiën",
                nematodirus: "Nematodirus",
                tapeworm: "Lintworm"
            },
            nextVet: "Volgende dierenarts gepland op (optioneel)",
            nextFecal: "Volgend mestonderzoek gepland op (optioneel)",
            planKind: "Wat",
            planKinds: { vet: "Dierenarts", fecal: "Mestonderzoek", other: "Anders" },
            planDate: "Uiterlijk op",
            saveVet: "Dierenartsbezoek opslaan",
            saveFecal: "Mestonderzoek opslaan",
            savePlan: "Planning opslaan",
            saveChanges: "Wijzigingen opslaan",
            cancelEdit: "Bewerken annuleren",
            editingBanner: "✏️ Bewerken",
            editTitle: "Bewerken",
            deleteTitle: "Verwijderen",
            confirmDeleteEntry: "Weet je zeker dat je dit item wilt verwijderen?",
            confirmDeletePlan: "Weet je zeker dat je deze planning wilt verwijderen?",
            filterAll: "Alles",
            filterVet: "🩺 Dierenarts",
            filterFecal: "🧪 Mest",
            badgeVet: "🩺 Dierenarts",
            badgeFecal: "🧪 Mestonderzoek",
            emptyAll: "Nog niets opgeslagen.",
            emptyFilter: "Niets gevonden in deze categorie.",
            alertSelectGoat: "Kies minstens één geit.",
            alertInvalidDate: "Kies een geldige datum.",
            alertFutureDate: "Je kunt geen gebeurtenis in de toekomst opslaan. Gebruik 'Plannen' of 'Volgende gepland op'.",
            alertPlanDate: "Kies een datum voor de planning.",
            alertPlanNote: "Geef een omschrijving voor deze planning.",
            alertFecalEmpty: "Vul minstens één veld in (een uitslag of een opmerking).",
            alertNotLoaded: "De geitengegevens zijn nog niet geladen. Probeer het zo opnieuw.",
            bannerLoading: "Geitengegevens laden...",
            bannerFail: "⚠️ Geitengegevens niet geladen. Tik om opnieuw te proberen",
            more: "Back-up & beheer geiten",
            exportBtn: "Geitengegevens exporteren",
            importBtn: "Back-up importeren",
            clearBtn: "Geitengegevens wissen",
            alertNoExport: "Geen geitengegevens om te exporteren.",
            shareTitle: "Geiten Back-up",
            alertImportSuccess: "Back-up succesvol geïmporteerd!",
            alertImportInvalid: "Ongeldig back-up bestand.",
            alertImportError: "Fout bij het lezen van het JSON-bestand.",
            confirmClear: "Weet je zeker dat je alle geitengegevens (inclusief planning) wilt wissen?",
            lastExport: (d) => `Laatste export: ${d}`,
            lastExportOld: (d) => `Laatste export: ${d} <br><strong style="color: var(--danger);">⚠️ Herinnering: Je laatste export is meer dan een maand geleden!</strong>`,
            lastExportNever: `Laatste export: Nog niet geëxporteerd <br><strong style="color: var(--danger);">⚠️ Vergeet niet een back-up te maken!</strong>`
        },
        en: {
            statsTitle: "Status",
            yearTitle: "This year",
            statVet: "Vet",
            statFecal: "Fecal",
            statPlanned: "Planned",
            statTotal: "Total",
            unitDays: "d",
            upcomingTitle: "Planned",
            upcomingEmpty: "Nothing planned.",
            dueToday: "today",
            dueTomorrow: "tomorrow",
            dueIn: (n) => `in ${n} days`,
            overdue: (n) => (n === 1 ? "1 day overdue" : `${n} days overdue`),
            doneTitle: "Done",
            tabVet: "🩺 Vet",
            tabFecal: "🧪 Fecal",
            tabPlan: "📅 Plan",
            which: "Which goats",
            date: "Date",
            noteVet: "What happened? (optional)",
            notePhVet: "e.g. check-up, looked at hooves, treated a wound...",
            noteFecal: "Remarks (optional)",
            notePhFecal: "e.g. advice from the vet, deworm or not...",
            notePlan: "Description",
            notePhPlan: "e.g. new fecal test after deworming",
            figures: "Results (mixed sample)",
            mixedSample: "Mixed sample",
            params: {
                strongyles: "Strongyles",
                coccidia: "Coccidia",
                nematodirus: "Nematodirus",
                tapeworm: "Tapeworm"
            },
            nextVet: "Next vet visit planned for (optional)",
            nextFecal: "Next fecal test planned for (optional)",
            planKind: "What",
            planKinds: { vet: "Vet", fecal: "Fecal test", other: "Other" },
            planDate: "Due by",
            saveVet: "Log vet visit",
            saveFecal: "Log fecal test",
            savePlan: "Save plan",
            saveChanges: "Save changes",
            cancelEdit: "Cancel editing",
            editingBanner: "✏️ Editing",
            editTitle: "Edit",
            deleteTitle: "Delete",
            confirmDeleteEntry: "Are you sure you want to delete this item?",
            confirmDeletePlan: "Are you sure you want to delete this plan?",
            filterAll: "All",
            filterVet: "🩺 Vet",
            filterFecal: "🧪 Fecal",
            badgeVet: "🩺 Vet",
            badgeFecal: "🧪 Fecal test",
            emptyAll: "Nothing logged yet.",
            emptyFilter: "Nothing found in this category.",
            alertSelectGoat: "Please select at least one goat.",
            alertInvalidDate: "Please select a valid date.",
            alertFutureDate: "You cannot log an event in the future. Use 'Plan' or 'Next planned for'.",
            alertPlanDate: "Please select a date for the plan.",
            alertPlanNote: "Please enter a description for this plan.",
            alertFecalEmpty: "Please fill in at least one field (a result or a remark).",
            alertNotLoaded: "The goat data has not been loaded yet. Please try again in a moment.",
            bannerLoading: "Loading goat data...",
            bannerFail: "⚠️ Goat data not loaded. Tap to retry",
            more: "Backup & management goats",
            exportBtn: "Export goat data",
            importBtn: "Import Backup",
            clearBtn: "Clear goat data",
            alertNoExport: "No goat data to export.",
            shareTitle: "Goats Backup",
            alertImportSuccess: "Backup imported successfully!",
            alertImportInvalid: "Invalid backup file.",
            alertImportError: "Error reading the JSON file.",
            confirmClear: "Are you sure you want to clear all goat data (including the planning)?",
            lastExport: (d) => `Last export: ${d}`,
            lastExportOld: (d) => `Last export: ${d} <br><strong style="color: var(--danger);">⚠️ Reminder: Your last export was over a month ago!</strong>`,
            lastExportNever: `Last export: Not exported yet <br><strong style="color: var(--danger);">⚠️ Don't forget to make a backup!</strong>`
        }
    };

    /* ---------- Gedeelde onderdelen uit app.js ---------- */
    const app = () => window.FlickApp;
    const lang = () => (app() ? app().getLang() : "nl");
    const dict = () => I18N[lang()] || I18N.nl;
    const locale = () => (app() ? app().t().locale : "nl-NL");
    const sdict = () => (app() ? app().t() : {});
    const setSync = (msg, needsAuth) => { if (app()) app().setSync(msg, needsAuth); };

    /* ---------- Elementen ---------- */
    const $ = (id) => document.getElementById(id);
    const viewHorse = $("view-horse");
    const viewGoats = $("view-goats");
    const pager = $("pager");
    const pagerThumb = $("pager-thumb");
    const animalButtons = document.querySelectorAll(".animal-btn");
    const gCarousel = $("g-stats-carousel");
    const gDots = document.querySelectorAll(".g-dot");

    const banner = $("g-banner");
    const card = $("g-card");
    const editBanner = $("g-edit-banner");
    const editBannerText = $("g-edit-banner-text");
    const tabs = document.querySelectorAll(".g-tab");
    const goatSection = $("g-goat-section");
    const chipsEl = $("g-chips");
    const dateGroup = $("g-date-group");
    const dateInput = $("g-date");
    const fecalGroup = $("g-fecal-group");
    const fecalFields = $("g-fecal-fields");
    const planGroup = $("g-plan-group");
    const planKind = $("g-plan-kind");
    const planDate = $("g-plan-date");
    const noteInput = $("g-note");
    const nextGroup = $("g-next-group");
    const nextDate = $("g-next-date");
    const saveBtn = $("g-save-btn");
    const cancelBtn = $("g-cancel-edit-btn");
    const exportBtn = $("g-export-btn");
    const importBtn = $("g-import-btn");
    const importFile = $("g-import-file");
    const clearBtn = $("g-clear-btn");
    const lastExportInfo = $("g-last-export-info");
    const filters = document.querySelectorAll(".g-filter");
    const historyList = $("g-history-list");
    const upcomingList = $("g-upcoming-list");

    /* ---------- Toestand ---------- */
    let state = { entries: [], planned: [], settings: {} };
    let loaded = false;
    let loading = false;
    let dirty = false;
    let saving = false;
    let saveQueued = false;
    let retryTimer = null;
    let bannerKind = null;      // null | "loading" | "fail"
    let gMode = "vet";          // "vet" | "fecal" | "plan"
    let gFilter = "all";
    let editing = null;         // { kind: "entry" | "plan", id }
    let animal = "horse";

    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

    function normalize(raw) {
        const r = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        const entries = Array.isArray(r.entries) ? r.entries.filter((e) => e && typeof e === "object") : [];
        const planned = Array.isArray(r.planned) ? r.planned.filter((p) => p && typeof p === "object") : [];
        entries.forEach((e) => { if (!e.id) e.id = uid(); if (!Array.isArray(e.goats)) e.goats = []; });
        planned.forEach((p) => { if (!p.id) p.id = uid(); });
        return { entries, planned, settings: r.settings && typeof r.settings === "object" ? r.settings : {} };
    }

    const snapshot = () => ({ version: 1, entries: state.entries, planned: state.planned, settings: state.settings });

    /* ---------- Datumhulpjes ---------- */
    function todayStr() {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        return now.toISOString().slice(0, 10);
    }
    function daysUntil(dateStr) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const d = new Date(dateStr + "T00:00:00");
        return Math.round((d - today) / 86400000);
    }
    function daysSince(iso) {
        const d = new Date(iso);
        d.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return Math.round((today - d) / 86400000);
    }
    function toLocalDateStr(iso) {
        const d = new Date(iso);
        if (isNaN(d)) return "";
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    }
    const fmtDate = (iso) => {
        const d = new Date(iso);
        return isNaN(d) ? "" : d.toLocaleDateString(locale());
    };
    const fmtDue = (due) => new Date(due + "T12:00:00").toLocaleDateString(locale());

    /* ---------- Opslag in Google Drive (eigen bestand) ---------- */
    function persist() {
        dirty = true;
        setSync(sdict().syncBusy);
        flush();
    }

    async function flush() {
        if (saving) {
            saveQueued = true;
            return;
        }
        saving = true;
        clearTimeout(retryTimer);
        try {
            do {
                saveQueued = false;
                await DriveSync.save(snapshot(), GOAT_FILE);
            } while (saveQueued);
            dirty = false;
            if (!(app() && app().isDirty())) setSync(sdict().syncOk);
        } catch (e) {
            console.warn("Goat save failed", e);
            if (e.code === "auth") {
                setSync(sdict().syncReconnect, true);
            } else {
                setSync(sdict().syncOffline);
                retryTimer = setTimeout(flush, 15000);
            }
        } finally {
            saving = false;
        }
    }

    function showBanner(kind) {
        bannerKind = kind;
        banner.classList.toggle("hidden", !kind);
        if (kind === "loading") banner.innerText = dict().bannerLoading;
        if (kind === "fail") banner.innerText = dict().bannerFail;
    }

    async function load() {
        if (loading) return;
        loading = true;
        showBanner("loading");
        try {
            const raw = await DriveSync.load(GOAT_FILE);
            state = normalize(raw);
            loaded = true;
            showBanner(null);
            renderAll();
        } catch (e) {
            console.warn("Goat load failed", e);
            showBanner("fail");
        } finally {
            loading = false;
        }
    }

    // Wijzigingen van een ander toestel ophalen (zonder lokale wijzigingen te overschrijven)
    async function refresh() {
        if (!loaded) { load(); return; }
        try {
            const raw = await DriveSync.load(GOAT_FILE);
            if (raw === null || dirty || saving || editing) return;
            const remote = normalize(raw);
            const local = { entries: state.entries, planned: state.planned, settings: state.settings };
            if (JSON.stringify(remote) === JSON.stringify(local)) return;
            state = remote;
            renderAll();
        } catch (e) {
            if (e.code === "auth") setSync(sdict().syncReconnect, true);
        }
    }

    banner.addEventListener("click", () => { if (bannerKind === "fail") load(); });

    function ensureLoaded() {
        if (loaded) return true;
        alert(dict().alertNotLoaded);
        return false;
    }

    /* ---------- Veegpagina: Flicka <-> Bibber & Brittje ---------- */
    const ANIMALS = ["horse", "goats"];
    const panes = [viewHorse, viewGoats];

    // De pager is zo hoog als de pagina die je bekijkt (geen lege ruimte onder de kortste pagina)
    function syncPagerHeight() {
        const pane = panes[ANIMALS.indexOf(animal)];
        if (pane && pane.offsetHeight) pager.style.height = pane.offsetHeight + "px";
    }

    function applyAnimal(a, remember) {
        animal = a;
        document.body.dataset.animal = a;
        animalButtons.forEach((b) => b.classList.toggle("active", b.dataset.animal === a));
        if (remember) {
            try { localStorage.setItem("flick_animal", a); } catch (e) { /* negeren */ }
        }
        syncPagerHeight();
    }

    function goTo(a, smooth) {
        pager.scrollTo({ left: ANIMALS.indexOf(a) * pager.clientWidth, behavior: smooth ? "smooth" : "auto" });
    }

    pager.addEventListener("scroll", () => {
        const w = pager.clientWidth || 1;
        const p = Math.min(1, Math.max(0, pager.scrollLeft / w));
        pagerThumb.style.transform = `translateX(${p * 100}%)`;
        const next = ANIMALS[p > 0.5 ? 1 : 0];
        if (next !== animal) applyAnimal(next, true);
    }, { passive: true });

    animalButtons.forEach((b) => b.addEventListener("click", () => {
        goTo(b.dataset.animal, true);
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
    }));

    window.addEventListener("resize", () => { goTo(animal, false); syncPagerHeight(); });
    if (window.ResizeObserver) {
        const ro = new ResizeObserver(syncPagerHeight);
        panes.forEach((p) => ro.observe(p));
    }

    /* ---------- Status-carrousel geiten (zelfde opbouw als bij Flicka) ---------- */
    function updateStatsTitle() {
        const width = gCarousel.clientWidth || 350;
        const idx = Math.round(gCarousel.scrollLeft / width);
        gDots.forEach((dot, i) => dot.classList.toggle("active", i === idx));
        $("g-stats-title").innerText = idx === 0 ? dict().statsTitle : dict().yearTitle;
    }
    gCarousel.addEventListener("scroll", updateStatsTitle);
    gDots.forEach((dot) => dot.addEventListener("click", () => {
        gCarousel.scrollTo({ left: parseInt(dot.dataset.slide, 10) * gCarousel.clientWidth, behavior: "smooth" });
    }));

    /* ---------- Formulier: geiten-chips en uitslagvelden ---------- */
    function buildChips() {
        chipsEl.innerHTML = "";
        GOATS.forEach((name) => {
            const label = document.createElement("label");
            label.className = "goat-chip";
            const input = document.createElement("input");
            input.type = "checkbox";
            input.value = name;
            input.checked = true;
            const span = document.createElement("span");
            span.innerText = `🐐 ${name}`;
            label.append(input, span);
            chipsEl.appendChild(label);
        });
    }

    // Mestonderzoek is een mengstaal van beide geiten: één set uitslagvelden
    function buildFecalFields() {
        fecalFields.innerHTML = "";
        const box = document.createElement("div");
        box.className = "g-fecal-goat";

        const grid = document.createElement("div");
        grid.className = "g-fecal-grid";

        PARAMS.forEach((p) => {
            const wrap = document.createElement("div");
            wrap.className = "g-param";
            const lbl = document.createElement("label");
            lbl.htmlFor = `g-fec-${p.key}`;
            lbl.dataset.paramLabel = p.key;
            const input = document.createElement("input");
            input.type = "number";
            input.inputMode = "decimal";
            input.min = "0";
            input.step = "any";
            input.placeholder = "–";
            input.id = `g-fec-${p.key}`;
            input.dataset.param = p.key;
            wrap.append(lbl, input);
            grid.appendChild(wrap);
        });

        box.appendChild(grid);
        fecalFields.appendChild(box);
    }

    const chipBoxes = () => Array.from(chipsEl.querySelectorAll("input"));
    const checkedGoats = () => chipBoxes().filter((c) => c.checked).map((c) => c.value);

    function collectResults() {
        const results = {};
        PARAMS.forEach((p) => {
            const el = $(`g-fec-${p.key}`);
            const v = el ? el.value.trim() : "";
            if (v !== "") {
                const n = Number(v);
                if (!isNaN(n) && n >= 0) results[p.key] = n;
            }
        });
        return results;
    }

    // Oudere uitslagen waren per geit opgeslagen ({Bibber: {...}, Brittje: {...}})
    const isLegacyResults = (r) => !!r && Object.keys(r).some((k) => GOATS.includes(k));

    function flatResults(r) {
        if (!r) return {};
        if (!isLegacyResults(r)) return r;
        const out = {};
        GOATS.forEach((name) => {
            const o = r[name] || {};
            PARAMS.forEach((p) => {
                if (out[p.key] === undefined && o[p.key] !== undefined && o[p.key] !== null) out[p.key] = o[p.key];
            });
        });
        return out;
    }

    function resetForm() {
        const today = todayStr();
        dateInput.value = today;
        dateInput.max = today;
        nextDate.value = "";
        noteInput.value = "";
        planKind.value = "vet";
        planDate.value = "";
        chipBoxes().forEach((c) => (c.checked = true));
        fecalFields.querySelectorAll("input").forEach((i) => (i.value = ""));
    }

    function updateLabels() {
        const d = dict();
        $("g-lbl-note").innerText = gMode === "vet" ? d.noteVet : gMode === "fecal" ? d.noteFecal : d.notePlan;
        noteInput.placeholder = gMode === "vet" ? d.notePhVet : gMode === "fecal" ? d.notePhFecal : d.notePhPlan;
        $("g-lbl-next").innerText = gMode === "fecal" ? d.nextFecal : d.nextVet;
        saveBtn.innerText = editing
            ? d.saveChanges
            : gMode === "vet" ? d.saveVet : gMode === "fecal" ? d.saveFecal : d.savePlan;
    }

    function setMode(m) {
        gMode = m;
        card.dataset.gmode = m;
        tabs.forEach((tb) => tb.classList.toggle("active", tb.dataset.gtab === m));
        const isEvent = m !== "plan";
        goatSection.classList.toggle("hidden", m !== "vet");   // bij mestonderzoek: mengstaal, geen keuze per geit
        dateGroup.classList.toggle("hidden", !isEvent);
        fecalGroup.classList.toggle("hidden", m !== "fecal");
        planGroup.classList.toggle("hidden", m !== "plan");
        nextGroup.classList.toggle("hidden", !isEvent || editing !== null);
        updateLabels();
    }

    tabs.forEach((tb) => tb.addEventListener("click", () => {
        if (editing) return;   // tijdens het bewerken blijft het type gelijk
        setMode(tb.dataset.gtab);
    }));

    /* ---------- Bewerken ---------- */
    function enterEditUI() {
        card.classList.add("is-editing");
        editBanner.classList.remove("hidden");
        cancelBtn.classList.remove("hidden");
    }

    function exitEdit() {
        editing = null;
        card.classList.remove("is-editing");
        editBanner.classList.add("hidden");
        cancelBtn.classList.add("hidden");
        resetForm();
        setMode(gMode);
        renderAll();
    }

    cancelBtn.addEventListener("click", exitEdit);

    function startEditEntry(id) {
        const entry = state.entries.find((e) => e.id === id);
        if (!entry) return;
        editing = { kind: "entry", id };
        enterEditUI();
        resetForm();
        setMode(entry.type === "fecal" ? "fecal" : "vet");

        if (entry.type !== "fecal") {
            chipBoxes().forEach((c) => (c.checked = (entry.goats || []).includes(c.value)));
        }
        dateInput.value = toLocalDateStr(entry.rawTimestamp) || todayStr();
        noteInput.value = entry.note || "";
        const flat = flatResults(entry.results);
        fecalFields.querySelectorAll("input").forEach((i) => {
            const val = flat[i.dataset.param];
            i.value = val === undefined || val === null ? "" : val;
        });
        renderAll();
        card.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function startEditPlan(id) {
        const item = state.planned.find((p) => p.id === id);
        if (!item) return;
        editing = { kind: "plan", id };
        enterEditUI();
        resetForm();
        setMode("plan");
        planKind.value = item.kind || "other";
        planDate.value = item.due || "";
        noteInput.value = item.note || "";
        renderAll();
        card.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function deleteEntry(id) {
        if (!ensureLoaded() || !confirm(dict().confirmDeleteEntry)) return;
        state.entries = state.entries.filter((e) => e.id !== id);
        const wasEditing = editing && editing.kind === "entry" && editing.id === id;
        persist();
        if (wasEditing) exitEdit(); else renderAll();
    }

    function deletePlan(id) {
        if (!ensureLoaded() || !confirm(dict().confirmDeletePlan)) return;
        state.planned = state.planned.filter((p) => p.id !== id);
        const wasEditing = editing && editing.kind === "plan" && editing.id === id;
        persist();
        if (wasEditing) exitEdit(); else renderAll();
    }

    function completePlan(id) {
        if (!ensureLoaded()) return;
        const item = state.planned.find((p) => p.id === id);
        if (!item) return;
        item.done = true;
        item.doneAt = new Date().toISOString();
        persist();
        if (editing && editing.kind === "plan" && editing.id === id) exitEdit(); else renderAll();
    }

    /* ---------- Opslaan ---------- */
    function saveEvent() {
        const d = dict();
        // Mestonderzoek = mengstaal van alle geiten; bij een dierenartsbezoek kies je de geiten
        const goats = gMode === "fecal" ? GOATS.slice() : checkedGoats();
        if (!goats.length) { alert(d.alertSelectGoat); return; }
        if (!dateInput.value) { alert(d.alertInvalidDate); return; }
        if (dateInput.value > todayStr()) { alert(d.alertFutureDate); return; }

        const note = noteInput.value.trim();
        const results = gMode === "fecal" ? collectResults() : null;
        // Geen enkel veld is verplicht, maar er moet wel minstens één veld zijn ingevuld
        if (gMode === "fecal" && Object.keys(results).length === 0 && !note) {
            alert(d.alertFecalEmpty);
            return;
        }

        const entry = {
            type: gMode,
            goats,
            rawTimestamp: new Date(dateInput.value + "T12:00:00").toISOString(),
            note
        };
        if (gMode === "fecal") entry.results = results;

        if (editing && editing.kind === "entry") {
            const idx = state.entries.findIndex((e) => e.id === editing.id);
            if (idx === -1) { exitEdit(); return; }
            entry.id = editing.id;
            entry.created = state.entries[idx].created || new Date().toISOString();
            state.entries[idx] = entry;
            persist();
            exitEdit();
            return;
        }

        entry.id = uid();
        entry.created = new Date().toISOString();
        state.entries.push(entry);

        // Een nieuw bezoek / mestonderzoek rondt openstaande planning van hetzelfde soort af
        state.planned.forEach((p) => {
            if (!p.done && p.kind === gMode) { p.done = true; p.doneAt = entry.created; }
        });
        // Optioneel meteen de volgende keer inplannen
        if (nextDate.value) {
            state.planned.push({ id: uid(), kind: gMode, due: nextDate.value, note: "", done: false, created: entry.created });
        }

        persist();
        resetForm();
        renderAll();
    }

    function savePlan() {
        const d = dict();
        const kind = planKind.value;
        const note = noteInput.value.trim();
        if (!planDate.value) { alert(d.alertPlanDate); return; }
        if (kind === "other" && !note) { alert(d.alertPlanNote); return; }

        if (editing && editing.kind === "plan") {
            const item = state.planned.find((p) => p.id === editing.id);
            if (!item) { exitEdit(); return; }
            item.kind = kind;
            item.due = planDate.value;
            item.note = note;
            persist();
            exitEdit();
            return;
        }

        state.planned.push({ id: uid(), kind, due: planDate.value, note, done: false, created: new Date().toISOString() });
        persist();
        resetForm();
        renderAll();
    }

    saveBtn.addEventListener("click", () => {
        if (!ensureLoaded()) return;
        if (gMode === "plan") savePlan(); else saveEvent();
    });

    /* ---------- Weergave ---------- */
    const openPlans = () =>
        state.planned.filter((p) => !p.done).sort((a, b) => String(a.due).localeCompare(String(b.due)));

    function whenText(due) {
        const d = dict();
        const n = daysUntil(due);
        if (n < 0) return d.overdue(-n);
        if (n === 0) return d.dueToday;
        if (n === 1) return d.dueTomorrow;
        return d.dueIn(n);
    }

    function setNum(el, value, unit) {
        el.textContent = "";
        el.append(String(value));
        if (unit && value !== "–") {
            const u = document.createElement("span");
            u.className = "stat-unit";
            u.textContent = unit;
            el.append(u);
        }
    }

    function renderStats() {
        const d = dict();
        const lastOf = (type) => {
            const list = state.entries.filter((e) => e.type === type && e.rawTimestamp);
            if (!list.length) return null;
            return list.reduce((a, b) => (new Date(a.rawTimestamp) > new Date(b.rawTimestamp) ? a : b));
        };

        // Pagina 1: dagen sinds laatste bezoek / mestonderzoek + aantal open plannen
        const v = lastOf("vet");
        const f = lastOf("fecal");
        setNum($("g-stat-vet"), v ? Math.max(0, daysSince(v.rawTimestamp)) : "–", d.unitDays);
        setNum($("g-stat-fecal"), f ? Math.max(0, daysSince(f.rawTimestamp)) : "–", d.unitDays);

        const open = openPlans();
        setNum($("g-stat-next"), open.length);
        $("g-stat-next-box").classList.toggle("overdue", open.some((p) => daysUntil(p.due) < 0));

        // Pagina 2: aantallen dit jaar
        const year = new Date().getFullYear();
        const inYear = state.entries.filter((e) => new Date(e.rawTimestamp).getFullYear() === year);
        const vets = inYear.filter((e) => e.type !== "fecal").length;
        const fecals = inYear.filter((e) => e.type === "fecal").length;
        setNum($("g-year-vet"), vets);
        setNum($("g-year-fecal"), fecals);
        setNum($("g-year-total"), vets + fecals);
    }

    function makeIconButton(cls, title, text, handler) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "icon-btn " + cls;
        b.title = title;
        b.innerText = text;
        b.addEventListener("click", handler);
        return b;
    }

    function renderUpcoming() {
        const d = dict();
        upcomingList.innerHTML = "";
        const open = openPlans();
        if (!open.length) {
            upcomingList.innerHTML = `<li class="g-up-empty">${d.upcomingEmpty}</li>`;
            return;
        }
        open.forEach((p) => {
            const late = daysUntil(p.due) < 0;
            const li = document.createElement("li");
            li.className = "g-up-item" + (late ? " overdue" : "") +
                (editing && editing.kind === "plan" && editing.id === p.id ? " being-edited" : "");

            const icon = document.createElement("div");
            icon.className = "g-up-icon";
            icon.innerText = KIND_ICON[p.kind] || "📌";

            const body = document.createElement("div");
            body.className = "g-up-body";

            const title = document.createElement("div");
            title.className = "g-up-title";
            title.innerText = p.kind === "other" ? (p.note || d.planKinds.other) : (d.planKinds[p.kind] || p.kind);

            const sub = document.createElement("div");
            sub.className = "g-up-sub";
            const dateSpan = document.createElement("span");
            dateSpan.innerText = fmtDue(p.due) + " · ";
            const when = document.createElement("span");
            when.className = "when";
            when.innerText = whenText(p.due);
            sub.append(dateSpan, when);

            body.append(title, sub);
            if (p.kind !== "other" && p.note) {
                const note = document.createElement("div");
                note.className = "g-up-note";
                note.innerText = p.note;
                body.appendChild(note);
            }

            const actions = document.createElement("div");
            actions.className = "item-actions";
            actions.append(
                makeIconButton("done-btn", d.doneTitle, "✓", () => completePlan(p.id)),
                makeIconButton("edit-btn", d.editTitle, "✏️", () => startEditPlan(p.id)),
                makeIconButton("delete-btn", d.deleteTitle, "🗑️", () => deletePlan(p.id))
            );

            li.append(icon, body, actions);
            upcomingList.appendChild(li);
        });
    }

    function renderHistory() {
        const d = dict();
        historyList.innerHTML = "";
        const all = state.entries;
        const filtered = all.filter((e) => gFilter === "all" || (e.type === "fecal" ? "fecal" : "vet") === gFilter);

        if (!filtered.length) {
            const msg = all.length === 0 ? d.emptyAll : d.emptyFilter;
            historyList.innerHTML = `<li class="empty">${msg}</li>`;
            return;
        }

        filtered
            .slice()
            .sort((a, b) =>
                new Date(b.rawTimestamp) - new Date(a.rawTimestamp) ||
                String(b.created || "").localeCompare(String(a.created || "")))
            .forEach((entry) => {
                const type = entry.type === "fecal" ? "fecal" : "vet";
                const li = document.createElement("li");
                li.className = `history-item g-${type}` +
                    (editing && editing.kind === "entry" && editing.id === entry.id ? " being-edited" : "");

                const head = document.createElement("div");
                head.className = "item-head";

                const headLeft = document.createElement("div");
                headLeft.className = "item-head-left";
                const badge = document.createElement("span");
                badge.className = `badge g-${type}`;
                badge.innerText = type === "fecal" ? d.badgeFecal : d.badgeVet;
                const time = document.createElement("div");
                time.className = "timestamp";
                time.innerText = fmtDate(entry.rawTimestamp);
                headLeft.append(badge, time);

                const actions = document.createElement("div");
                actions.className = "item-actions";
                actions.append(
                    makeIconButton("edit-btn", d.editTitle, "✏️", () => startEditEntry(entry.id)),
                    makeIconButton("delete-btn", d.deleteTitle, "🗑️", () => deleteEntry(entry.id))
                );

                head.append(headLeft, actions);
                li.appendChild(head);

                const tags = document.createElement("div");
                tags.className = "activity-tags";
                const mixed = type === "fecal" && !isLegacyResults(entry.results);
                if (mixed) {
                    const tag = document.createElement("span");
                    tag.className = "tag goat-tag";
                    tag.innerText = `🐐 ${d.mixedSample}`;
                    tags.appendChild(tag);
                } else {
                    (entry.goats || []).forEach((name) => {
                        const tag = document.createElement("span");
                        tag.className = "tag goat-tag";
                        tag.innerText = `🐐 ${name}`;
                        tags.appendChild(tag);
                    });
                }
                li.appendChild(tags);

                // Uitslag mestonderzoek (mengstaal)
                if (type === "fecal" && entry.results) {
                    const wrap = document.createElement("div");
                    wrap.className = "g-results";
                    const addRow = (res, name) => {
                        const parts = PARAMS.filter((p) => res[p.key] !== undefined && res[p.key] !== null);
                        if (!parts.length) return;
                        const row = document.createElement("div");
                        row.className = "g-result-goat";
                        if (name) {
                            const label = document.createElement("span");
                            label.className = "g-result-name";
                            label.innerText = name;
                            row.appendChild(label);
                        }
                        parts.forEach((p) => {
                            const tag = document.createElement("span");
                            tag.className = "tag param-tag";
                            tag.innerText = `${d.params[p.key]} ${Number(res[p.key]).toLocaleString(locale())} ${p.unit}`;
                            row.appendChild(tag);
                        });
                        wrap.appendChild(row);
                    };
                    if (isLegacyResults(entry.results)) {
                        Object.keys(entry.results).forEach((name) => addRow(entry.results[name] || {}, name));
                    } else {
                        addRow(entry.results, null);
                    }
                    if (wrap.children.length) li.appendChild(wrap);
                }

                if (entry.note) {
                    const noteDiv = document.createElement("div");
                    noteDiv.className = "entry-note";
                    noteDiv.innerText = entry.note;
                    li.appendChild(noteDiv);
                }

                historyList.appendChild(li);
            });
    }

    filters.forEach((f) => f.addEventListener("click", () => {
        gFilter = f.dataset.gfilter;
        filters.forEach((x) => x.classList.toggle("active", x === f));
        renderHistory();
    }));

    function renderLastExport() {
        const d = dict();
        const last = state.settings.lastExportDate;
        if (!last) {
            lastExportInfo.innerHTML = d.lastExportNever;
            return;
        }
        const exportDate = new Date(last);
        const diffDays = Math.ceil(Math.abs(new Date() - exportDate) / 86400000);
        const formatted = exportDate.toLocaleDateString(locale());
        if (diffDays > 30) lastExportInfo.innerHTML = d.lastExportOld(formatted);
        else lastExportInfo.innerText = d.lastExport(formatted);
    }

    function renderAll() {
        renderStats();
        renderUpcoming();
        renderHistory();
        renderLastExport();
    }

    /* ---------- Back-up (alleen geitengegevens) ---------- */
    exportBtn.addEventListener("click", () => {
        const d = dict();
        if (!state.entries.length && !state.planned.length) {
            alert(d.alertNoExport);
            return;
        }
        const dataStr = JSON.stringify({ version: 1, entries: state.entries, planned: state.planned }, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const file = new File([blob], "flick_goats_backup.json", { type: "application/json" });

        function markExported() {
            if (!loaded) return;
            state.settings.lastExportDate = new Date().toISOString();
            persist();
            renderLastExport();
        }
        function downloadFile() {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "flick_goats_backup.json";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            markExported();
        }

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ title: d.shareTitle, files: [file] })
                .then(markExported)
                .catch((err) => {
                    if (err.name === "AbortError") return;
                    downloadFile();
                });
        } else {
            downloadFile();
        }
    });

    importBtn.addEventListener("click", () => importFile.click());

    importFile.addEventListener("change", (event) => {
        const d = dict();
        const file = event.target.files[0];
        if (!file) return;
        if (!ensureLoaded()) { importFile.value = ""; return; }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data && typeof data === "object" && !Array.isArray(data) &&
                    (Array.isArray(data.entries) || Array.isArray(data.planned))) {
                    const imported = normalize(data);
                    state.entries = imported.entries;
                    state.planned = imported.planned;
                    persist();
                    if (editing) exitEdit(); else renderAll();
                    alert(d.alertImportSuccess);
                } else {
                    alert(d.alertImportInvalid);
                }
            } catch (err) {
                alert(d.alertImportError);
            }
            importFile.value = "";
        };
        reader.readAsText(file);
    });

    clearBtn.addEventListener("click", () => {
        if (!ensureLoaded() || !confirm(dict().confirmClear)) return;
        state.entries = [];
        state.planned = [];
        delete state.settings.lastExportDate;
        persist();
        if (editing) exitEdit(); else renderAll();
    });

    /* ---------- Taal ---------- */
    function applyLanguage() {
        const d = dict();
        $("g-lbl-stat-vet").innerText = d.statVet;
        $("g-lbl-stat-fecal").innerText = d.statFecal;
        $("g-lbl-stat-next").innerText = d.statPlanned;
        $("g-lbl-year-vet").innerText = d.statVet;
        $("g-lbl-year-fecal").innerText = d.statFecal;
        $("g-lbl-year-total").innerText = d.statTotal;
        updateStatsTitle();
        $("g-upcoming-title").innerText = d.upcomingTitle;

        $("g-tab-vet").innerText = d.tabVet;
        $("g-tab-fecal").innerText = d.tabFecal;
        $("g-tab-plan").innerText = d.tabPlan;

        $("g-lbl-which").innerText = d.which;
        $("g-lbl-date").innerText = d.date;
        $("g-lbl-figures").innerText = d.figures;
        fecalFields.querySelectorAll("[data-param-label]").forEach((el) => {
            const p = PARAMS.find((x) => x.key === el.dataset.paramLabel);
            el.innerText = `${d.params[p.key]} (${p.unit})`;
        });

        $("g-lbl-kind").innerText = d.planKind;
        Array.from(planKind.options).forEach((o) => { o.text = d.planKinds[o.value] || o.text; });
        $("g-lbl-due").innerText = d.planDate;

        editBannerText.innerText = d.editingBanner;
        cancelBtn.innerText = d.cancelEdit;
        updateLabels();

        $("g-lbl-more").innerText = d.more;
        exportBtn.innerText = d.exportBtn;
        importBtn.innerText = d.importBtn;
        clearBtn.innerText = d.clearBtn;

        $("g-filter-all").innerText = d.filterAll;
        $("g-filter-vet").innerText = d.filterVet;
        $("g-filter-fecal").innerText = d.filterFecal;

        if (bannerKind) showBanner(bannerKind);
        renderAll();
    }

    /* ---------- Koppeling met app.js ---------- */
    window.FlickGoats = {
        applyLanguage,
        load,
        refresh,
        isDirty: () => dirty || saving,
        flushIfDirty: () => { if (dirty && loaded) flush(); },
        reconnected: () => {
            if (!loaded) load();
            else if (dirty) flush();
            else refresh();
        }
    };

    /* ---------- Start ---------- */
    buildChips();
    buildFecalFields();
    resetForm();
    setMode("vet");
    let savedAnimal = "horse";
    try { savedAnimal = localStorage.getItem("flick_animal") === "goats" ? "goats" : "horse"; } catch (e) { /* negeren */ }
    applyAnimal(savedAnimal, false);
    goTo(savedAnimal, false);
    syncPagerHeight();
    applyLanguage();
});

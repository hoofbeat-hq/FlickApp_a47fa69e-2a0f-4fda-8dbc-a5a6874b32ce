document.addEventListener("DOMContentLoaded", () => {
    const card = document.getElementById("card");
    const editBanner = document.getElementById("edit-banner");
    const editBannerText = document.getElementById("edit-banner-text");
    const tabs = document.querySelectorAll(".tab");
    const filters = document.querySelectorAll(".filter");
    const trainingSection = document.getElementById("training-section");
    const zorgSection = document.getElementById("zorg-section");
    const trainingBoxes = document.querySelectorAll('input[name="training"]');
    const zorgBoxes = document.querySelectorAll('input[name="zorg"]');
    const datePicker = document.getElementById("date-picker");
    const durationGroup = document.getElementById("duration-group");
    const durationSelect = document.getElementById("duration-select");
    const medicationGroup = document.getElementById("medication-group");
    const medicationInput = document.getElementById("medication-input");
    const noteGroup = document.getElementById("note-group");
    const noteInput = document.getElementById("note-input");
    const saveButton = document.getElementById("save-btn");
    const cancelEditButton = document.getElementById("cancel-edit-btn");
    const exportButton = document.getElementById("export-btn");
    const importButton = document.getElementById("import-btn");
    const importFileInput = document.getElementById("import-file-input");
    const clearButton = document.getElementById("clear-btn");
    const historyList = document.getElementById("history-list");
    const lastExportInfo = document.getElementById("last-export-info");
    const langButton = document.getElementById("lang-btn");
    const syncStatus = document.getElementById("sync-status");
    const authGate = document.getElementById("auth-gate");
    const gateText = document.getElementById("gate-text");
    const gateButton = document.getElementById("gate-btn");

    // Statistieken elementen
    const statsCarousel = document.getElementById("stats-carousel");
    const statsPeriodTitle = document.getElementById("stats-period-title");
    const statsDots = document.querySelectorAll(".dot");
    const statWeekTraining = document.getElementById("stat-week-training");
    const statWeekMinutes = document.getElementById("stat-week-minutes");
    const statWeekZorg = document.getElementById("stat-week-zorg");
    const statMonthTraining = document.getElementById("stat-month-training");
    const statMonthMinutes = document.getElementById("stat-month-minutes");
    const statMonthZorg = document.getElementById("stat-month-zorg");

    const TRAINING = ["Longeren", "Rijden", "Grondwerk"];
    const CARE = ["Dierenarts", "Hoefsmid", "Medicatie"];

    let mode = "training";
    let historyFilter = "all";
    let editingIndex = null;
    let lang = "nl";

    const I18N = {
        nl: {
            locale: "nl-NL",
            version: "Versie 1.8",
            switchBtn: "EN",
            switchTitle: "Switch to English",
            thisWeek: "Deze week",
            thisMonth: (m) => `Deze maand (${m})`,
            statTrainings: "Trainingen",
            statMinutes: "Minuten",
            statCare: "Zorg",
            tabTraining: "🏇 Training",
            tabCare: "🩺 Zorg",
            date: "Datum",
            duration: "Duur",
            medicationLabel: "Medicatie (naam & dosering)",
            medicationPlaceholder: "bv. Bute 2 g, 2x per dag",
            noteLabel: "Notitie (optioneel)",
            notePlaceholder: "bv. vaccinatie, nieuwe ijzers, controle over 6 weken...",
            saveTraining: "Training opslaan",
            saveCare: "Zorg opslaan",
            saveChanges: "Wijzigingen opslaan",
            cancelEdit: "Bewerken annuleren",
            editingBanner: "✏️ Activiteit bewerken",
            editTitle: "Bewerken",
            deleteTitle: "Verwijderen",
            confirmDeleteEntry: "Weet je zeker dat je deze activiteit wilt verwijderen?",
            more: "Back-up & beheer",
            exportBtn: "Geschiedenis exporteren",
            importBtn: "Back-up importeren",
            clearBtn: "Geschiedenis wissen",
            gateLoading: "Laden uit Google Drive...",
            gateText: "Meld je aan met Google om je geschiedenis uit Google Drive te laden.",
            gateSignin: "☁️ Aanmelden met Google",
            gateError: "Kon Google Drive niet bereiken. Controleer je verbinding.",
            gateRetry: "🔄 Opnieuw proberen",
            syncReconnect: "⚠️ Sessie verlopen: tik hier om opnieuw te verbinden",
            syncBusy: "⏳ Bezig...",
            syncOk: "✅ Gesynchroniseerd",
            syncOffline: "⚠️ Nog niet opgeslagen, nieuwe poging volgt...",
            syncFail: "⚠️ Niet verbonden, tik om opnieuw te proberen",
            filterAll: "Alles",
            filterTraining: "🏇 Training",
            filterCare: "🩺 Zorg",
            badgeTraining: "🏇 Training",
            badgeCare: "🩺 Zorg",
            badgeBoth: "Training + Zorg",
            emptyAll: "Nog geen activiteiten opgeslagen.",
            emptyFilter: "Niets gevonden in deze categorie.",
            alertSelectTraining: "Kies minstens één trainingsactiviteit.",
            alertSelectCare: "Kies minstens één zorgactiviteit.",
            alertInvalidDate: "Kies een geldige datum.",
            alertFutureDate: "Je kunt geen activiteit in de toekomst opslaan.",
            alertMedicationRequired: "Vul de naam (en dosering) van de medicatie in.",
            alertNoExport: "Geen geschiedenis om te exporteren.",
            shareTitle: "Activiteiten Geschiedenis Back-up",
            alertImportSuccess: "Back-up succesvol geïmporteerd!",
            alertImportInvalid: "Ongeldig back-up bestand.",
            alertImportError: "Fout bij het lezen van het JSON-bestand.",
            confirmClear: "Weet je zeker dat je alle opgeslagen activiteiten wilt wissen?",
            lastExport: (d) => `Laatste export: ${d}`,
            lastExportOld: (d) => `Laatste export: ${d} <br><strong style="color: var(--danger);">⚠️ Herinnering: Je laatste export is meer dan een maand geleden!</strong>`,
            lastExportNever: `Laatste export: Nog niet geëxporteerd <br><strong style="color: var(--danger);">⚠️ Vergeet niet een back-up te maken!</strong>`,
            hrSingular: "uur",
            hrPlural: "uur",
            moreThan2Hrs: "> 2 uur",
            activities: {
                Longeren: "Longeren",
                Rijden: "Rijden",
                Grondwerk: "Grondwerk",
                Dierenarts: "Dierenarts",
                Hoefsmid: "Hoefsmid",
                Medicatie: "Medicatie"
            },
            durationOptions: {
                "60": "60 min (1 uur)",
                "75": "75 min (1 uur 15m)",
                "90": "90 min (1 uur 30m)",
                "120": "120 min (2 uur)",
                ">120": "> 2 uur"
            }
        },
        en: {
            locale: "en-GB",
            version: "Version 1.8",
            switchBtn: "NL",
            switchTitle: "Wissel naar Nederlands",
            thisWeek: "This week",
            thisMonth: (m) => `This month (${m})`,
            statTrainings: "Trainings",
            statMinutes: "Minutes",
            statCare: "Care",
            tabTraining: "🏇 Training",
            tabCare: "🩺 Care",
            date: "Date",
            duration: "Duration",
            medicationLabel: "Medication (name & dosage)",
            medicationPlaceholder: "e.g. Bute 2 g, 2x daily",
            noteLabel: "Note (optional)",
            notePlaceholder: "e.g. vaccination, new shoes, check-up in 6 weeks...",
            saveTraining: "Log training",
            saveCare: "Log care",
            saveChanges: "Save changes",
            cancelEdit: "Cancel editing",
            editingBanner: "✏️ Editing entry",
            editTitle: "Edit",
            deleteTitle: "Delete",
            confirmDeleteEntry: "Are you sure you want to delete this activity?",
            more: "Backup & management",
            exportBtn: "Export History",
            importBtn: "Import Backup",
            clearBtn: "Clear History",
            gateLoading: "Loading from Google Drive...",
            gateText: "Sign in with Google to load your history from Google Drive.",
            gateSignin: "☁️ Sign in with Google",
            gateError: "Could not reach Google Drive. Check your connection.",
            gateRetry: "🔄 Try again",
            syncReconnect: "⚠️ Session expired: tap here to reconnect",
            syncBusy: "⏳ Working...",
            syncOk: "✅ Synced",
            syncOffline: "⚠️ Not saved yet, retrying...",
            syncFail: "⚠️ Not connected, tap to retry",
            filterAll: "All",
            filterTraining: "🏇 Training",
            filterCare: "🩺 Care",
            badgeTraining: "🏇 Training",
            badgeCare: "🩺 Care",
            badgeBoth: "Training + Care",
            emptyAll: "No activities logged yet.",
            emptyFilter: "Nothing found in this category.",
            alertSelectTraining: "Please select at least one training activity.",
            alertSelectCare: "Please select at least one care activity.",
            alertInvalidDate: "Please select a valid date.",
            alertFutureDate: "You cannot log an activity with a future date.",
            alertMedicationRequired: "Please enter the name (and dosage) of the medication.",
            alertNoExport: "No history to export.",
            shareTitle: "Activity History Backup",
            alertImportSuccess: "Backup imported successfully!",
            alertImportInvalid: "Invalid backup file.",
            alertImportError: "Error reading the JSON file.",
            confirmClear: "Are you sure you want to clear all logged activities?",
            lastExport: (d) => `Last export: ${d}`,
            lastExportOld: (d) => `Last export: ${d} <br><strong style="color: var(--danger);">⚠️ Reminder: Your last export was over a month ago!</strong>`,
            lastExportNever: `Last export: Not exported yet <br><strong style="color: var(--danger);">⚠️ Don't forget to make a backup!</strong>`,
            hrSingular: "hr",
            hrPlural: "hrs",
            moreThan2Hrs: "> 2 hrs",
            activities: {
                Longeren: "Lunging",
                Rijden: "Riding",
                Grondwerk: "Groundwork",
                Dierenarts: "Vet",
                Hoefsmid: "Farrier",
                Medicatie: "Medication"
            },
            durationOptions: {
                "60": "60 min (1 hr)",
                "75": "75 min (1 hr 15m)",
                "90": "90 min (1 hr 30m)",
                "120": "120 min (2 hrs)",
                ">120": "> 2 hrs"
            }
        }
    };

    function t() {
        return I18N[lang];
    }

    function translateActivity(key) {
        return t().activities[key] || key;
    }

    function updateSaveButtonText() {
        if (editingIndex !== null) {
            saveButton.innerText = t().saveChanges;
        } else {
            saveButton.innerText = mode === "training" ? t().saveTraining : t().saveCare;
        }
    }

    function applyLanguage() {
        const dict = t();
        document.documentElement.lang = lang;

        document.getElementById("app-version").innerText = dict.version;
        langButton.innerText = dict.switchBtn;
        langButton.title = dict.switchTitle;

        editBannerText.innerText = dict.editingBanner;
        cancelEditButton.innerText = dict.cancelEdit;

        document.getElementById("lbl-week-training").innerText = dict.statTrainings;
        document.getElementById("lbl-week-minutes").innerText = dict.statMinutes;
        document.getElementById("lbl-week-zorg").innerText = dict.statCare;
        document.getElementById("lbl-month-training").innerText = dict.statTrainings;
        document.getElementById("lbl-month-minutes").innerText = dict.statMinutes;
        document.getElementById("lbl-month-zorg").innerText = dict.statCare;

        document.getElementById("tab-training").innerText = dict.tabTraining;
        document.getElementById("tab-zorg").innerText = dict.tabCare;

        document.querySelectorAll("[data-act-label]").forEach((el) => {
            el.innerText = translateActivity(el.dataset.actLabel);
        });

        document.getElementById("lbl-date").innerText = dict.date;
        document.getElementById("lbl-duration").innerText = dict.duration;
        document.getElementById("lbl-medication").innerText = dict.medicationLabel;
        medicationInput.placeholder = dict.medicationPlaceholder;
        document.getElementById("lbl-note").innerText = dict.noteLabel;
        noteInput.placeholder = dict.notePlaceholder;

        updateSaveButtonText();

        document.getElementById("lbl-more").innerText = dict.more;
        exportButton.innerText = dict.exportBtn;
        importButton.innerText = dict.importBtn;
        clearButton.innerText = dict.clearBtn;

        document.getElementById("filter-all").innerText = dict.filterAll;
        document.getElementById("filter-training").innerText = dict.filterTraining;
        document.getElementById("filter-zorg").innerText = dict.filterCare;

        Array.from(durationSelect.options).forEach((opt) => {
            if (dict.durationOptions[opt.value]) {
                opt.text = dict.durationOptions[opt.value];
            }
        });

        updateStatsTitle();
        setGate(gateKind);
        renderHistory();
        if (window.FlickGoats) FlickGoats.applyLanguage();
    }

    langButton.addEventListener("click", () => {
        lang = lang === "nl" ? "en" : "nl";
        if (loaded) {
            state.settings.lang = lang;
            persist();
        }
        applyLanguage();
    });

    /* ---------- Swipe-carrousel logica ---------- */
    function getMonthTitle() {
        const monthName = new Date().toLocaleDateString(t().locale, { month: "long" });
        return t().thisMonth(monthName);
    }

    function updateStatsTitle() {
        const width = statsCarousel.clientWidth || 350;
        const slideIndex = Math.round(statsCarousel.scrollLeft / width);
        statsDots.forEach((dot, idx) => dot.classList.toggle("active", idx === slideIndex));
        statsPeriodTitle.innerText = slideIndex === 0 ? t().thisWeek : getMonthTitle();
    }

    statsCarousel.addEventListener("scroll", updateStatsTitle);

    statsDots.forEach((dot) => {
        dot.addEventListener("click", () => {
            const idx = parseInt(dot.dataset.slide, 10);
            statsCarousel.scrollTo({ left: idx * statsCarousel.clientWidth, behavior: "smooth" });
        });
    });

    function getActivityIcon(name) {
        switch (name) {
            case "Longeren": return "🔄";
            case "Rijden": return "🏇";
            case "Grondwerk": return "👣";
            case "Dierenarts": return "🩺";
            case "Hoefsmid": return "🔨";
            case "Medicatie": return "💊";
            default: return "📌";
        }
    }

    function getCategory(entry) {
        const hasTraining = entry.activities.some((a) => TRAINING.includes(a));
        const hasCare = entry.activities.some((a) => CARE.includes(a));
        if (hasTraining && hasCare) return "beide";
        return hasCare ? "zorg" : "training";
    }

    function getChecked(boxes) {
        return Array.from(boxes).filter((cb) => cb.checked).map((cb) => cb.value);
    }

    /* ---------- Formulier: tabs & bewerken ---------- */
    function updateZorgFields() {
        const hasMedication = getChecked(zorgBoxes).includes("Medicatie");
        medicationGroup.classList.toggle("hidden", mode !== "zorg" || !hasMedication);
        noteGroup.classList.toggle("hidden", mode !== "zorg");
    }

    function setMode(newMode) {
        mode = newMode;
        card.dataset.mode = mode;
        tabs.forEach((tEl) => tEl.classList.toggle("active", tEl.dataset.tab === mode));
        trainingSection.classList.toggle("hidden", mode !== "training");
        zorgSection.classList.toggle("hidden", mode !== "zorg");
        durationGroup.classList.toggle("hidden", mode !== "training");
        updateSaveButtonText();
        updateZorgFields();
    }

    tabs.forEach((tEl) => tEl.addEventListener("click", () => setMode(tEl.dataset.tab)));
    zorgBoxes.forEach((cb) => cb.addEventListener("change", updateZorgFields));

    function resetToDefaults() {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        const isoString = now.toISOString().slice(0, 10);

        datePicker.value = isoString;
        datePicker.max = isoString;
        durationSelect.value = "20";
        medicationInput.value = "";
        noteInput.value = "";
    }

    function exitEditMode() {
        editingIndex = null;
        card.classList.remove("is-editing");
        editBanner.classList.add("hidden");
        cancelEditButton.classList.add("hidden");
        trainingBoxes.forEach((cb) => (cb.checked = false));
        zorgBoxes.forEach((cb) => (cb.checked = false));
        resetToDefaults();
        updateSaveButtonText();
        updateZorgFields();
    }

    function startEditEntry(index) {
        const history = getHistory();
        const entry = history[index];
        if (!entry) return;

        editingIndex = index;
        card.classList.add("is-editing");
        editBanner.classList.remove("hidden");
        cancelEditButton.classList.remove("hidden");

        // Kies het juiste tabblad voor deze activiteit
        const hasTraining = entry.activities.some((a) => TRAINING.includes(a));
        const hasCare = entry.activities.some((a) => CARE.includes(a));
        const targetMode = hasTraining ? "training" : "zorg";
        setMode(targetMode);

        // Vink de bijbehorende activiteiten aan
        trainingBoxes.forEach((cb) => {
            cb.checked = entry.activities.includes(cb.value);
        });
        zorgBoxes.forEach((cb) => {
            cb.checked = entry.activities.includes(cb.value);
        });

        // Zet datum om naar YYYY-MM-DD in lokale tijd
        const dObj = new Date(entry.rawTimestamp);
        if (!isNaN(dObj)) {
            const localDate = new Date(dObj.getTime() - dObj.getTimezoneOffset() * 60000);
            datePicker.value = localDate.toISOString().slice(0, 10);
        }

        // Duur, medicatie en notitie invullen
        durationSelect.value = entry.duration || "20";
        medicationInput.value = entry.medication || "";
        noteInput.value = entry.note || "";

        updateZorgFields();
        updateSaveButtonText();
        renderHistory();

        card.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function deleteEntry(index) {
        if (!confirm(t().confirmDeleteEntry)) return;

        const history = getHistory();
        history.splice(index, 1);
        saveHistory(history);

        if (editingIndex !== null) {
            if (editingIndex === index) {
                exitEditMode();
            } else if (editingIndex > index) {
                editingIndex--;
            }
        }

        renderHistory();
    }

    cancelEditButton.addEventListener("click", () => {
        exitEditMode();
        renderHistory();
    });

    /* ---------- Opslag: alles staat in Google Drive ---------- */
    let state = { history: [], settings: {} };
    let loaded = false;      // gegevens zijn uit Drive geladen
    let dirty = false;       // er zijn wijzigingen die nog niet in Drive staan
    let saving = false;
    let saveQueued = false;
    let retryTimer = null;
    let gateKind = "loading";
    const LEGACY_KEYS = ["activityHistory", "lastExportDate", "flickapp_lang", "flick_drive_dirty", "flick_drive_synced_once"];

    function getHistory() {
        return state.history;
    }

    function snapshot() {
        return { version: 2, history: state.history, settings: state.settings };
    }

    function normalize(raw) {
        if (Array.isArray(raw)) return { history: raw, settings: {} };
        if (raw && typeof raw === "object") {
            return { history: Array.isArray(raw.history) ? raw.history : [], settings: raw.settings || {} };
        }
        return { history: [], settings: {} };
    }

    const entryKey = (e) =>
        JSON.stringify([e.rawTimestamp, e.activities, e.duration, e.medication, e.note]);

    function setSync(msg, needsAuth = false) {
        syncStatus.innerText = msg;
        syncStatus.classList.toggle("warn", needsAuth || msg.startsWith("⚠️"));
        syncStatus.dataset.needsAuth = needsAuth ? "1" : "";
    }

    // kind: null (verbergen) | "loading" | "signin" | "error"
    function setGate(kind) {
        const dict = t();
        authGate.classList.toggle("hidden", kind === null);
        if (kind === "loading") {
            gateText.innerText = dict.gateLoading;
            gateButton.classList.add("hidden");
        } else if (kind === "signin") {
            gateText.innerText = dict.gateText;
            gateButton.innerText = dict.gateSignin;
            gateButton.classList.remove("hidden");
        } else if (kind === "error") {
            gateText.innerText = dict.gateError;
            gateButton.innerText = dict.gateRetry;
            gateButton.classList.remove("hidden");
        }
    }

    // Elke wijziging gaat via saveHistory() of persist() naar Google Drive
    function saveHistory(history) {
        state.history = history;
        persist();
    }

    function persist() {
        dirty = true;
        setSync(t().syncBusy);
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
                await DriveSync.save(snapshot());
            } while (saveQueued);
            dirty = false;
            if (!(window.FlickGoats && FlickGoats.isDirty())) setSync(t().syncOk);
        } catch (e) {
            console.warn("Drive save failed", e);
            if (e.code === "auth") {
                setSync(t().syncReconnect, true);
            } else {
                setSync(t().syncOffline);
                retryTimer = setTimeout(flush, 15000);
            }
        } finally {
            saving = false;
        }
    }

    async function loadFromDrive() {
        const data = normalize(await DriveSync.load());

        // Eenmalige migratie van gegevens die nog in localStorage stonden
        try {
            const old = JSON.parse(localStorage.getItem("activityHistory") || "[]");
            if (Array.isArray(old) && old.length) {
                const seen = new Set(data.history.map(entryKey));
                data.history.push(...old.filter((e) => !seen.has(entryKey(e))));
            }
        } catch (e) { /* ongeldige oude data negeren */ }
        const oldLang = localStorage.getItem("flickapp_lang");
        if (oldLang && !data.settings.lang) data.settings.lang = oldLang;
        const oldExport = localStorage.getItem("lastExportDate");
        if (oldExport && !data.settings.lastExportDate) data.settings.lastExportDate = oldExport;

        const hasLegacy = LEGACY_KEYS.some((k) => localStorage.getItem(k) !== null);
        state = data;
        if (hasLegacy) {
            await DriveSync.save(snapshot());                       // eerst veilig in Drive...
            LEGACY_KEYS.forEach((k) => localStorage.removeItem(k)); // ...dan pas lokaal opruimen
        }
    }

    // interactive=false: enkel een nog geldige sessie gebruiken; true: Google-venster tonen
    async function startSession(interactive) {
        gateKind = "loading";
        setGate(gateKind);
        try {
            await DriveSync.signIn(interactive);
            await loadFromDrive();
            loaded = true;
            lang = state.settings.lang || lang;
            gateKind = null;
            applyLanguage();
            setSync(t().syncOk);
            if (window.FlickGoats) FlickGoats.load();   // geitengegevens (eigen bestand) laden
        } catch (e) {
            console.warn("Session start failed", e);
            gateKind = e.code === "auth" ? "signin" : "error";
            setGate(gateKind);
        }
    }

    // Haal wijzigingen van andere toestellen op (zonder lokale wijzigingen te overschrijven)
    async function refreshFromDrive() {
        try {
            const raw = await DriveSync.load();
            if (raw === null || dirty || saving || editingIndex !== null) return;
            const remote = normalize(raw);
            if (JSON.stringify(remote) === JSON.stringify({ history: state.history, settings: state.settings })) return;
            state = remote;
            lang = state.settings.lang || lang;
            applyLanguage();
            setSync(t().syncOk);
        } catch (e) {
            if (e.code === "auth") setSync(t().syncReconnect, true);
        }
    }

    async function reconnect() {
        try {
            await DriveSync.signIn(true);
            if (dirty) await flush();
            else await refreshFromDrive();
            if (window.FlickGoats) FlickGoats.reconnected();
        } catch (e) {
            setSync(t().syncReconnect, true);
        }
    }

    gateButton.addEventListener("click", () => startSession(true));
    syncStatus.addEventListener("click", () => {
        if (syncStatus.dataset.needsAuth) reconnect();
    });

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && loaded) {
            refreshFromDrive();
            if (window.FlickGoats) FlickGoats.refresh();
        }
    });
    window.addEventListener("online", () => {
        if (dirty) flush();
        if (window.FlickGoats) FlickGoats.flushIfDirty();
    });
    window.addEventListener("beforeunload", (e) => {
        if (dirty || (window.FlickGoats && FlickGoats.isDirty())) {
            e.preventDefault();
            e.returnValue = "";
        }
    });

    function formatDurationText(val) {
        if (!val) return null;
        if (val === ">120") return t().moreThan2Hrs;

        const minutes = parseInt(val, 10);
        if (isNaN(minutes)) return val;
        if (minutes < 60) return `${minutes} min`;

        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        const hrText = hours === 1 ? `1 ${t().hrSingular}` : `${hours} ${t().hrPlural}`;

        return mins > 0 ? `${hrText} ${mins}m` : hrText;
    }

    /* ---------- Statistieken (Week & Maand) ---------- */
    function renderStats() {
        const history = getHistory();
        const now = new Date();

        const weekStart = new Date(now);
        weekStart.setHours(0, 0, 0, 0);
        const dayOfWeek = (weekStart.getDay() + 6) % 7;
        weekStart.setDate(weekStart.getDate() - dayOfWeek);

        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

        let wTrainings = 0, wMinutes = 0, wZorg = 0;
        let mTrainings = 0, mMinutes = 0, mZorg = 0;

        history.forEach((entry) => {
            const entryDate = new Date(entry.rawTimestamp);
            const isTraining = entry.activities.some((a) => TRAINING.includes(a));
            const isCare = entry.activities.some((a) => CARE.includes(a));
            const mins = entry.duration === ">120" ? 120 : parseInt(entry.duration, 10);

            if (entryDate >= weekStart) {
                if (isTraining) {
                    wTrainings++;
                    if (!isNaN(mins)) wMinutes += mins;
                }
                if (isCare) wZorg++;
            }

            if (entryDate >= monthStart) {
                if (isTraining) {
                    mTrainings++;
                    if (!isNaN(mins)) mMinutes += mins;
                }
                if (isCare) mZorg++;
            }
        });

        statWeekTraining.innerText = wTrainings;
        statWeekMinutes.innerText = wMinutes;
        statWeekZorg.innerText = wZorg;

        statMonthTraining.innerText = mTrainings;
        statMonthMinutes.innerText = mMinutes;
        statMonthZorg.innerText = mZorg;
    }

    /* ---------- Historiek ---------- */
    function renderHistory() {
        const dict = t();
        const all = getHistory();
        historyList.innerHTML = "";

        // Bewaar oorspronkelijke index uit localStorage voor bewerken/verwijderen
        const indexed = all.map((entry, originalIndex) => ({ entry, originalIndex }));

        const filtered = indexed.filter(({ entry }) => {
            if (historyFilter === "all") return true;
            const cat = getCategory(entry);
            return cat === historyFilter || cat === "beide";
        });

        if (filtered.length === 0) {
            const msg = all.length === 0 ? dict.emptyAll : dict.emptyFilter;
            historyList.innerHTML = `<li class="empty">${msg}</li>`;
        } else {
            filtered.sort((a, b) => new Date(b.entry.rawTimestamp) - new Date(a.entry.rawTimestamp));

            filtered.forEach(({ entry, originalIndex }) => {
                const cat = getCategory(entry);
                const li = document.createElement("li");
                li.className = "history-item cat-" + cat + (editingIndex === originalIndex ? " being-edited" : "");

                const head = document.createElement("div");
                head.className = "item-head";

                const headLeft = document.createElement("div");
                headLeft.className = "item-head-left";

                const badge = document.createElement("span");
                badge.className = "badge " + cat;
                badge.innerText = cat === "training" ? dict.badgeTraining : cat === "zorg" ? dict.badgeCare : dict.badgeBoth;

                const timeDiv = document.createElement("div");
                timeDiv.className = "timestamp";
                const dObj = new Date(entry.rawTimestamp);
                timeDiv.innerText = !isNaN(dObj) ? dObj.toLocaleDateString(dict.locale) : entry.timestamp;

                headLeft.appendChild(badge);
                headLeft.appendChild(timeDiv);

                const actionsDiv = document.createElement("div");
                actionsDiv.className = "item-actions";

                const editBtn = document.createElement("button");
                editBtn.type = "button";
                editBtn.className = "icon-btn edit-btn";
                editBtn.title = dict.editTitle;
                editBtn.innerText = "✏️";
                editBtn.addEventListener("click", () => startEditEntry(originalIndex));

                const deleteBtn = document.createElement("button");
                deleteBtn.type = "button";
                deleteBtn.className = "icon-btn delete-btn";
                deleteBtn.title = dict.deleteTitle;
                deleteBtn.innerText = "🗑️";
                deleteBtn.addEventListener("click", () => deleteEntry(originalIndex));

                actionsDiv.appendChild(editBtn);
                actionsDiv.appendChild(deleteBtn);

                head.appendChild(headLeft);
                head.appendChild(actionsDiv);

                const tagsDiv = document.createElement("div");
                tagsDiv.className = "activity-tags";

                entry.activities.forEach((act) => {
                    const tag = document.createElement("span");
                    tag.className = "tag" + (CARE.includes(act) ? " care-tag" : "");
                    let label = `${getActivityIcon(act)} ${translateActivity(act)}`;
                    if (act === "Medicatie" && entry.medication) label += `: ${entry.medication}`;
                    tag.innerText = label;
                    tagsDiv.appendChild(tag);
                });

                if (entry.duration) {
                    const durationTag = document.createElement("span");
                    durationTag.className = "tag duration-tag";
                    durationTag.innerText = `⏱ ${formatDurationText(entry.duration)}`;
                    tagsDiv.appendChild(durationTag);
                }

                li.appendChild(head);
                li.appendChild(tagsDiv);

                if (entry.note) {
                    const noteDiv = document.createElement("div");
                    noteDiv.className = "entry-note";
                    noteDiv.innerText = entry.note;
                    li.appendChild(noteDiv);
                }

                historyList.appendChild(li);
            });
        }
        renderStats();
        renderLastExportDate();
    }

    filters.forEach((f) => {
        f.addEventListener("click", () => {
            historyFilter = f.dataset.filter;
            filters.forEach((x) => x.classList.toggle("active", x === f));
            renderHistory();
        });
    });

    /* ---------- Opslaan / Bijwerken ---------- */
    saveButton.addEventListener("click", () => {
        const dict = t();
        const boxes = mode === "training" ? trainingBoxes : zorgBoxes;
        const selectedActivities = getChecked(boxes);

        if (selectedActivities.length === 0) {
            alert(mode === "training" ? dict.alertSelectTraining : dict.alertSelectCare);
            return;
        }

        if (!datePicker.value) {
            alert(dict.alertInvalidDate);
            return;
        }

        const selectedDate = new Date(datePicker.value + "T12:00:00");
        const todayLocal = new Date();
        todayLocal.setMinutes(todayLocal.getMinutes() - todayLocal.getTimezoneOffset());
        const todayStr = todayLocal.toISOString().slice(0, 10);

        if (datePicker.value > todayStr) {
            alert(dict.alertFutureDate);
            return;
        }

        const medication = medicationInput.value.trim();
        if (mode === "zorg" && selectedActivities.includes("Medicatie") && !medication) {
            alert(dict.alertMedicationRequired);
            return;
        }

        const history = getHistory();
        const existingEntry = editingIndex !== null ? history[editingIndex] : null;

        // Behoud eventuele activiteiten uit de andere categorie bij oudere gecombineerde items
        let combinedActivities = [...selectedActivities];
        if (existingEntry) {
            const otherActivities = existingEntry.activities.filter((a) =>
                mode === "training" ? !TRAINING.includes(a) : !CARE.includes(a)
            );
            combinedActivities = [...selectedActivities, ...otherActivities];
        }

        const hasTraining = combinedActivities.some((a) => TRAINING.includes(a));
        const hasCare = combinedActivities.some((a) => CARE.includes(a));
        const updatedCategory = hasTraining && hasCare ? "beide" : hasCare ? "zorg" : "training";

        const updatedEntry = {
            category: updatedCategory,
            activities: combinedActivities,
            duration: mode === "training"
                ? durationSelect.value
                : (existingEntry && hasTraining ? existingEntry.duration : null),
            timestamp: selectedDate.toLocaleDateString(dict.locale),
            rawTimestamp: selectedDate.toISOString()
        };

        if (mode === "zorg") {
            if (selectedActivities.includes("Medicatie")) updatedEntry.medication = medication;
            if (noteInput.value.trim()) updatedEntry.note = noteInput.value.trim();
        } else if (existingEntry && hasCare) {
            if (existingEntry.medication) updatedEntry.medication = existingEntry.medication;
            if (existingEntry.note) updatedEntry.note = existingEntry.note;
        }

        if (editingIndex !== null && existingEntry) {
            history[editingIndex] = updatedEntry;
            saveHistory(history);
            exitEditMode();
        } else {
            history.push(updatedEntry);
            saveHistory(history);
            boxes.forEach((cb) => (cb.checked = false));
            resetToDefaults();
            updateZorgFields();
        }

        renderHistory();
    });

    /* ---------- Back-up ---------- */
    exportButton.addEventListener("click", () => {
        const dict = t();
        const history = getHistory();
        if (history.length === 0) {
            alert(dict.alertNoExport);
            return;
        }

        const dataStr = JSON.stringify(history, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const file = new File([blob], "activity_history_backup.json", { type: "application/json" });

        function markExported() {
            state.settings.lastExportDate = new Date().toISOString();
            persist();
            renderLastExportDate();
        }

        function downloadFile() {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "activity_history_backup.json";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            markExported();
        }

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ title: dict.shareTitle, files: [file] })
                .then(markExported)
                .catch((err) => {
                    if (err.name === "AbortError") return; // gebruiker heeft het delen geannuleerd
                    downloadFile();                        // delen niet toegestaan: gewoon downloaden
                });
        } else {
            downloadFile();
        }
    });

    importButton.addEventListener("click", () => importFileInput.click());

    importFileInput.addEventListener("change", (event) => {
        const dict = t();
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                if (Array.isArray(importedData)) {
                    saveHistory(importedData);
                    if (editingIndex !== null) exitEditMode();
                    renderHistory();
                    alert(dict.alertImportSuccess);
                } else {
                    alert(dict.alertImportInvalid);
                }
            } catch (err) {
                alert(dict.alertImportError);
            }
            importFileInput.value = "";
        };
        reader.readAsText(file);
    });

    clearButton.addEventListener("click", () => {
        if (confirm(t().confirmClear)) {
            delete state.settings.lastExportDate;
            saveHistory([]);
            if (editingIndex !== null) exitEditMode();
            renderHistory();
        }
    });

    function renderLastExportDate() {
        const dict = t();
        const lastExport = state.settings.lastExportDate;
        if (lastExport) {
            const exportDate = new Date(lastExport);
            const now = new Date();
            const diffTime = Math.abs(now - exportDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            const formattedDate = exportDate.toLocaleDateString(dict.locale);

            if (diffDays > 30) {
                lastExportInfo.innerHTML = dict.lastExportOld(formattedDate);
            } else {
                lastExportInfo.innerText = dict.lastExport(formattedDate);
            }
        } else {
            lastExportInfo.innerHTML = dict.lastExportNever;
        }
    }

    // Gedeelde onderdelen voor goats.js (taal, sync-status, openstaande wijzigingen)
    window.FlickApp = {
        getLang: () => lang,
        t: () => t(),
        setSync: (msg, needsAuth) => setSync(msg, needsAuth),
        isDirty: () => dirty || saving
    };

    function onStart() {
        resetToDefaults();
        setMode("training");
        applyLanguage();
        startSession(false);
    }

    onStart();
});
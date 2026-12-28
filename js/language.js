const SUPPORTED_LANGUAGES = [
    { code: "en", name: "English" },
    { code: "zh-CN", name: "简体中文" },
    { code: "zh-TW", name: "繁體中文" },
    { code: "ja", name: "日本語" },
    { code: "ko", name: "한국어" },
    { code: "fr", name: "Français" },
    { code: "de", name: "Deutsch" },
    { code: "es", name: "Español" }
];

const STORAGE_KEY = "give-me-one-language";
const cache = new Map();

function detectLanguage() {
    const languages = navigator.languages || [navigator.language || "en"];

    for (const language of languages) {
        const lang = language.toLowerCase();

        if (lang.startsWith("zh")) {
            if (lang.includes("tw") || lang.includes("hk") || lang.includes("mo")) {
                return "zh-TW";
            }
            return "zh-CN";
        }

        const code = lang.split("-")[0];

        if (SUPPORTED_LANGUAGES.some(item => item.code === code)) {
            return code;
        }
    }

    return "en";
}

function readStoredLanguage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored && SUPPORTED_LANGUAGES.some(item => item.code === stored)) {
            return stored;
        }
    } catch (error) {
        // localStorage may be unavailable (private mode, file://)
    }
    return null;
}

function storeLanguage(language) {
    try {
        localStorage.setItem(STORAGE_KEY, language);
    } catch (error) {
        // ignore
    }
}

async function loadLanguage(language) {
    if (cache.has(language)) {
        return cache.get(language);
    }

    const response = await fetch(`locales/${language}.json`);

    if (!response.ok) {
        throw new Error(`Failed to load locale: ${language}`);
    }

    const dictionary = await response.json();
    cache.set(language, dictionary);
    return dictionary;
}

function applyTranslations(dictionary) {
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        const value = dictionary[key];

        if (Array.isArray(value)) {
            element.innerHTML = value.join("<br>");
        } else if (typeof value === "string") {
            element.innerHTML = value;
        }
    });
}

function buildLanguageSwitcher() {
    const select = document.getElementById("language-switcher");
    if (!select) return null;

    select.innerHTML = "";

    for (const { code, name } of SUPPORTED_LANGUAGES) {
        const option = document.createElement("option");
        option.value = code;
        option.textContent = name;
        select.appendChild(option);
    }

    return select;
}

async function setLanguage(language, select) {
    let activeLanguage = language;
    let dictionary;

    try {
        dictionary = await loadLanguage(activeLanguage);
    } catch (error) {
        if (activeLanguage === "en") {
            throw error;
        }
        activeLanguage = "en";
        dictionary = await loadLanguage(activeLanguage);
    }

    document.documentElement.lang = activeLanguage;
    applyTranslations(dictionary);

    if (select) {
        select.value = activeLanguage;
    }
}

async function initLanguage() {
    const select = buildLanguageSwitcher();
    const initialLanguage = readStoredLanguage() || detectLanguage();

    await setLanguage(initialLanguage, select);

    if (select) {
        select.addEventListener("change", async event => {
            const language = event.target.value;
            storeLanguage(language);
            try {
                await setLanguage(language, select);
            } catch (error) {
                console.error("Failed to change language:", error);
            }
        });
    }
}

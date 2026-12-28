const SUPPORTED_LANGUAGES = [
    "en", "zh-CN", "zh-TW", "ja", "ko", "fr", "de", "es"
];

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

        if (SUPPORTED_LANGUAGES.includes(code)) {
            return code;
        }
    }

    return "en";
}

function applyTranslations(dictionary) {
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        const value = dictionary[key];

        if (Array.isArray(value)) {
            element.innerHTML = value.join("<br>");
        } else if (value) {
            element.innerHTML = value;
        }
    });
}

async function loadLanguage(language) {
    const response = await fetch(`locales/${language}.json`);

    if (!response.ok) {
        throw new Error(`Failed to load locale: ${language}`);
    }

    return response.json();
}

async function initLanguage() {
    let language = detectLanguage();
    let dictionary;

    try {
        dictionary = await loadLanguage(language);
    } catch (error) {
        if (language === "en") throw error;
        language = "en";
        dictionary = await loadLanguage(language);
    }

    document.documentElement.lang = language;
    applyTranslations(dictionary);
}

document.addEventListener("DOMContentLoaded", () => {
    initLanguage().catch(error => {
        console.error("Failed to initialize language:", error);
    });
});

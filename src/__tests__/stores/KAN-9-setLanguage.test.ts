import { describe, expect, test } from "@jest/globals";
import { useBoundStore } from "~/hooks/useBoundStore";
import languages, { type Language } from "~/utils/languages";

describe("KAN-9: Set active language", () => {
    test("active language defaults to Spanish", () => {
        const curLang: Language = useBoundStore.getState().language; // Get current language
        expect(curLang.name).toBe("Spanish"); // Check current language is Spanish
    });

    test("setLanguage() updates the active language", () => {
        const frenchIndex = 7;
        useBoundStore.getState().setLanguage(languages[frenchIndex]); // Set current language to French
        const curLang: Language = useBoundStore.getState().language; // Get current language
        expect(curLang.name).toBe("French"); // Check current language is French
    });
});
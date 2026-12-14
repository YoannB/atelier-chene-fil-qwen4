import { expect, test } from "@playwright/test";
import { languageButton, languageOption, themeToggle } from "./support/home";
import { lpRe } from "./support/locale-path";

test.describe("Home — structural smoke", () => {
    test("shows the hero and the appointment section", async ({ page }) => {
        await page.goto("/");

        await expect(page.locator("h1")).toBeVisible();
        // The hero CTA is a real <a> (Button link mode) pointing at the appointment page.
        await expect(page.getByRole("link", { name: /prendre rendez-vous|book an appointment/i })).toBeVisible();
    });

    test("FR ↔ EN language switch keeps the current page", async ({ page }) => {
        await page.goto("/");

        await languageButton(page).click();
        await languageOption(page, "Français").click();

        await expect(page).toHaveURL(lpRe("fr"));

        await languageButton(page).click();
        await languageOption(page, "English").click();

        await expect(page).toHaveURL(lpRe("en"));
    });

    test("the theme toggle sets data-theme on <html>", async ({ page }) => {
        await page.goto("/");

        const before = await page.getAttribute("html", "data-theme");

        await themeToggle(page).click();

        const after = await page.getAttribute("html", "data-theme");

        expect(after).not.toBe(before);
        expect(["light", "dark"]).toContain(after);
    });
});

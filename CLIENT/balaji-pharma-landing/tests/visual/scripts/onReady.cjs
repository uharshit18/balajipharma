// After load: scroll through once so lazy sections and images render, back to the top, then freeze CSS
// transitions and animations (the header colour fade, the logo strip) so two captures of the same page match.
module.exports = async (page) => {
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
    });
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}' });
    await page.waitForTimeout(600);
};

// Before each capture: never send visits to the real Google Analytics property, and ask for reduced motion
// so script-driven entrance animations jump to their end state (captures of the same page then match).
module.exports = async (page) => {
    await page.route(/google-analytics\.com|googletagmanager\.com|doubleclick\.net/, (route) => route.abort());
    await page.emulateMedia({ reducedMotion: 'reduce' });
};

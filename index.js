document.addEventListener("DOMContentLoaded", () => {
    // Hero elemek fokozatos megjelenítése betöltéskor
    const heroElements = document.querySelectorAll(".fade-in");
    heroElements.forEach((el, index) => {
        setTimeout(() => {
            el.classList.add("visible");
        }, index * 150);
    });

    // Kártyák megjelenítése görgetéskor (Intersection Observer)
    const revealElements = document.querySelectorAll(".reveal");
    const observerOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach((el) => observer.observe(el));
});

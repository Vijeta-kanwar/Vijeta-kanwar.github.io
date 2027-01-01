
document.addEventListener("DOMContentLoaded", () => {

    // ==================================
    // 1. FOUNTAIN PEN ANIMATION
    // ==================================

    const svg = document.getElementById("calligraphy");
    const pen = document.getElementById("fountainPen");
    const path = document.getElementById("penPath");
    const reveal = document.getElementById("revealRect");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (svg && pen && path && reveal) {

        const totalLength = path.getTotalLength();

        const duration = reducedMotion ? 0 : 5200;
        let startTime = null;

        pen.style.opacity = "1";

        function animatePen(timestamp) {

            if (startTime === null) {
                startTime = timestamp;
            }

            let progress = reducedMotion
                ? 1
                : Math.min((timestamp - startTime) / duration, 1);

            // Smooth movement
            const eased = progress < 0.5
                ? 2 * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;

            const distance = eased * totalLength;

            const point = path.getPointAtLength(distance);

            const nextPoint = path.getPointAtLength(
                Math.min(distance + 1, totalLength)
            );

            // Calculate pen direction
            const angle = Math.atan2(
                nextPoint.y - point.y,
                nextPoint.x - point.x
            ) * 180 / Math.PI;

            // Move pen along the path
            pen.setAttribute(
                "transform",
                `translate(${point.x}, ${point.y}) rotate(${angle - 48})`
            );

            // Reveal the lettering
            reveal.setAttribute(
                "width",
                Math.min(point.x + 40, 1100)
            );

            if (progress < 1) {
                requestAnimationFrame(animatePen);
            }

        }

        requestAnimationFrame(animatePen);
    }


    // ==================================
    // 2. MOBILE NAVIGATION
    // ==================================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            navLinks.classList.toggle("open");

            const isOpen = navLinks.classList.contains("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.textContent = isOpen ? "✕" : "☰";

        });

        navLinks.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                navLinks.classList.remove("open");

                menuToggle.textContent = "☰";

                menuToggle.setAttribute("aria-expanded", "false");

            });

        });

    }


    // ==================================
    // 3. SCROLL REVEAL
    // ==================================

    const sections = document.querySelectorAll(".section");

    if ("IntersectionObserver" in window) {

        document.documentElement.classList.add("js-enabled");

        const observer = new IntersectionObserver(
            (entries) => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

        sections.forEach(section => {
            observer.observe(section);
        });

    } else {

        sections.forEach(section => {
            section.classList.add("visible");
        });

    }


    // ==================================
    // 4. CURRENT NAVIGATION LINK
    // ==================================

    const navItems = document.querySelectorAll(
        '.nav-links a[href^="#"]'
    );

    const sectionTargets = document.querySelectorAll(
        "main section[id]"
    );

    if ("IntersectionObserver" in window) {

        const navObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        const currentId = entry.target.id;

                        navItems.forEach(item => {

                            const active =
                                item.getAttribute("href") ===
                                `#${currentId}`;

                            if (active) {
                                item.setAttribute(
                                    "aria-current",
                                    "location"
                                );
                            } else {
                                item.removeAttribute("aria-current");
                            }

                        });

                    }

                });

            },
            {
                rootMargin: "-25% 0px -65% 0px"
            }
        );

        sectionTargets.forEach(section => {
            navObserver.observe(section);
        });

    }


    // ==================================
    // 5. FOOTER YEAR
    // ==================================

    const footer = document.querySelector("footer");

    if (footer) {
        footer.setAttribute("data-ready", "true");
    }

});
const pen = document.querySelector(".pen-cursor");

if (pen && window.matchMedia("(pointer: fine)").matches) {

    document.addEventListener("mousemove", (e) => {
        pen.style.left = e.clientX + "px";
        pen.style.top = e.clientY + "px";
    });

    document.addEventListener("mousedown", () => {
        pen.classList.add("active");
    });

    document.addEventListener("mouseup", () => {
        pen.classList.remove("active");
    });
}

/* ===== SCROLL REVEAL ===== */

const revealElements = document.querySelectorAll(
    ".section-heading, .skill-group, .timeline-item, .project-card, .contact-content"
);

// Add reveal classes
revealElements.forEach((element, index) => {
    element.classList.add("reveal");

    if (element.classList.contains("section-heading")) {
        element.classList.add("reveal-heading");
    }

    // Small stagger between neighbouring elements
    if (element.classList.contains("skill-group")) {
        element.style.transitionDelay = `${(index % 3) * 100}ms`;
    }
});

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }

    });

}, {
    threshold: 0.15
});

revealElements.forEach(element => {
    observer.observe(element);
});

/* ===== INK TRAIL EFFECT ===== */

const canvas = document.getElementById("ink-trail");
const ctx = canvas.getContext("2d");

let points = [];
let mouseX = 0;
let mouseY = 0;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    points.push({
        x: mouseX,
        y: mouseY,
        age: 0
    });

    if (points.length > 35) {
        points.shift();
    }
});

function drawInk() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    points.forEach(point => {
        point.age++;
    });

    points = points.filter(point => point.age < 35);

    for (let i = 1; i < points.length; i++) {

        const previous = points[i - 1];
        const current = points[i];

        const opacity = Math.max(0, 1 - current.age / 35);

        ctx.beginPath();

        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(current.x, current.y);

        ctx.strokeStyle = `rgba(27, 48, 91, ${opacity * 0.55})`;

        ctx.lineWidth = Math.max(0.5, 2.2 * opacity);

        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.stroke();
    }

    requestAnimationFrame(drawInk);
}

if (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
    drawInk();
}

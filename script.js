// Mobile navigation and active section highlighting.
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-menu a");

navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("active");

    navToggle.classList.toggle("active", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("active");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
    });
});

// Reveal elements as they enter the viewport.
const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

revealElements.forEach((element) => revealObserver.observe(element));

// Keep the navigation state in sync with the section currently in view.
const sections = document.querySelectorAll("main section[id]");

const sectionObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((section) => sectionObserver.observe(section));

// Validate the contact form before showing a success message.
const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");

const validators = {
    name(value) {
        return value.trim().length >= 2 ? "" : "Please enter your name.";
    },
    email(value) {
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return pattern.test(value.trim()) ? "" : "Please enter a valid email address.";
    },
    message(value) {
        return value.trim().length >= 10 ? "" : "Please write a message with at least 10 characters.";
    }
};

function setFieldError(field, message) {
    const formGroup = field.closest(".form-group");
    const errorMessage = formGroup.querySelector(".error-message");

    formGroup.classList.toggle("error", Boolean(message));
    errorMessage.textContent = message;
}

function validateField(field) {
    const validator = validators[field.name];
    const message = validator ? validator(field.value) : "";

    setFieldError(field, message);
    return !message;
}

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = [...contactForm.querySelectorAll("input, textarea")];
    const validationResults = fields.map(validateField);
    const isValid = validationResults.every(Boolean);

    if (!isValid) {
        formStatus.textContent = "";
        return;
    }

    contactForm.reset();
    formStatus.textContent = "Thanks, your message is ready to send.";
});

contactForm.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("input", () => {
        validateField(field);
        formStatus.textContent = "";
    });
});

// Build a lightweight resume download without requiring an extra file.
const resumeContent = `Daves Ortiz
Software Developer & Cybersecurity
Email: daves@davesortiz.com

About
I'm a professional software developer and Computer Science sophomore with a goal of becoming a Software Engineer.

Skills
HTML, CSS, JavaScript, C++, C#, Swift, Git, GitHub, VS Code, Cybersecurity Basics

Projects
Calculator App
Student Management App
ATM Machine Program
Mood Tracker App
Portfolio Website
`;

const resumeBlob = new Blob([resumeContent], { type: "text/plain" });
const resumeUrl = URL.createObjectURL(resumeBlob);

document.querySelectorAll(".resume-download").forEach((link) => {
    link.href = resumeUrl;
});

// Cybersecurity-inspired animated background for the hero section.
const canvas = document.querySelector(".hero-grid");
const context = canvas.getContext("2d");
let particles = [];
let animationFrame;

function resizeCanvas() {
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(canvas.offsetWidth * pixelRatio);
    canvas.height = Math.floor(canvas.offsetHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function createParticles() {
    const particleCount = Math.min(90, Math.max(38, Math.floor(window.innerWidth / 18)));

    particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        speedX: (Math.random() - 0.5) * 0.45,
        speedY: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.8 + 0.8
    }));
}

function drawBackgroundGrid() {
    const gridSize = 54;

    context.strokeStyle = "rgba(88, 166, 255, 0.07)";
    context.lineWidth = 1;

    for (let x = 0; x < canvas.offsetWidth; x += gridSize) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, canvas.offsetHeight);
        context.stroke();
    }

    for (let y = 0; y < canvas.offsetHeight; y += gridSize) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(canvas.offsetWidth, y);
        context.stroke();
    }
}

function drawParticles() {
    context.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
    drawBackgroundGrid();

    particles.forEach((particle, index) => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.x < 0 || particle.x > canvas.offsetWidth) {
            particle.speedX *= -1;
        }

        if (particle.y < 0 || particle.y > canvas.offsetHeight) {
            particle.speedY *= -1;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(45, 248, 200, 0.72)";
        context.fill();

        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
            const nextParticle = particles[nextIndex];
            const distance = Math.hypot(particle.x - nextParticle.x, particle.y - nextParticle.y);

            if (distance < 125) {
                context.beginPath();
                context.moveTo(particle.x, particle.y);
                context.lineTo(nextParticle.x, nextParticle.y);
                context.strokeStyle = `rgba(88, 166, 255, ${0.18 - distance / 900})`;
                context.lineWidth = 1;
                context.stroke();
            }
        }
    });

    animationFrame = requestAnimationFrame(drawParticles);
}

function startHeroAnimation() {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    createParticles();
    drawParticles();
}

window.addEventListener("resize", startHeroAnimation);
startHeroAnimation();

// Current year stays fresh without manual edits.
document.querySelector("#currentYear").textContent = new Date().getFullYear();

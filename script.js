/* =====================================================
   STUDIO NAMMA — POLISHED JAVASCRIPT
   ===================================================== */

/* ---------- ELEMENT REFS ---------- */
const navmid      = document.querySelector('.nav-mid');
const b1          = document.querySelector('.b1');
const b2          = document.querySelector('.b2');
const hLinks      = document.querySelectorAll('.h');
const hoverBox    = document.querySelector('.hover-box');
const cursor      = document.querySelector('.cursor');
const playground  = document.querySelector('.playground');
const projCards   = document.querySelectorAll('.project-card');
const talkEl      = document.querySelector('.talk');
const helloEl     = document.querySelector('.hello');
const serviceRows = document.querySelectorAll('.services > div[class^="se"]');
const titleEl     = document.querySelector('.title');
const images      = document.querySelectorAll('.images1 img');

/* ---------- STATE ---------- */
let isOpen    = false;
let imgIndex  = 0;
let imgTimer;
let zCtr      = 1;

/* Mouse position (raw) */
let mouseX = 0, mouseY = 0;
/* Cursor position (lerped) */
let curX = 0, curY = 0;
/* Hover-box position (slower lerp) */
let hbX = window.innerWidth / 2, hbY = window.innerHeight / 2;

/* ---------- LERP HELPER ---------- */
const lerp = (a, b, n) => a + (b - a) * n;

/* ---------- RAF LOOP — smooth cursor + hover-box ---------- */
function raf() {
    /* Cursor: fast lerp */
    curX = lerp(curX, mouseX, 0.18);
    curY = lerp(curY, mouseY, 0.18);
    if (cursor) {
        cursor.style.left = curX + 'px';
        cursor.style.top  = curY + 'px';
    }

    /* Hover-box: slow lerp */
    hbX = lerp(hbX, mouseX, 0.09);
    hbY = lerp(hbY, mouseY, 0.09);
    if (hoverBox) {
        hoverBox.style.left = hbX + 'px';
        hoverBox.style.top  = hbY + 'px';
    }

    /* talk tooltip: medium lerp */
    if (talkEl && talkEl.classList.contains('hello-hover')) {
        talkEl.style.left = lerp(parseFloat(talkEl.style.left || mouseX), mouseX, 0.13) + 'px';
        talkEl.style.top  = lerp(parseFloat(talkEl.style.top  || mouseY), mouseY, 0.13) + 'px';
    }

    requestAnimationFrame(raf);
}

document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});
requestAnimationFrame(raf);

/* ---------- FLOATING TAG (project cards) — lerped ---------- */
const tagPositions = new Map(); // card -> {x, y, tx, ty}

projCards.forEach(card => {
    const container = card.parentElement;
    const tag       = container.querySelector('.floating-tag');
    if (!tag) return;

    let tx = 0, ty = 0;
    let active = false;

    function lerpTag() {
        if (!active) return;
        tx = lerp(tx, mouseX, 0.14);
        ty = lerp(ty, mouseY, 0.14);
        tag.style.left = tx + 'px';
        tag.style.top  = ty + 'px';
        requestAnimationFrame(lerpTag);
    }

    card.addEventListener('mouseenter', () => {
        tx = mouseX; ty = mouseY;
        tag.style.opacity = '1';
        active = true;
        lerpTag();
    });

    card.addEventListener('mouseleave', () => {
        tag.style.opacity = '0';
        active = false;
    });
});

/* ---------- NAV MENU TOGGLE ---------- */
if (navmid && b1) {
    navmid.addEventListener('mouseover', () => {
        if (!isOpen) navmid.textContent = 'OPEN';
    });
    navmid.addEventListener('mouseout', () => {
        if (!isOpen) navmid.textContent = 'MENU';
    });
    navmid.addEventListener('click', () => {
        isOpen = !isOpen;
        b1.classList.toggle('moveDown', isOpen);
        navmid.textContent = isOpen ? 'CLOSE' : 'MENU';
    });
}

/* ---------- MENU LINKS HOVER ---------- */
hLinks.forEach(el => {
    el.addEventListener('mouseover', () => {
        el.style.transform = 'translateX(3%)';
    });
    el.addEventListener('mouseout', () => {
        el.style.transform = 'translateX(0)';
    });
});

/* ---------- HOVER BOX VISIBILITY ---------- */
if (hoverBox) {
    [b1, b2].forEach(section => {
        if (!section) return;
        section.addEventListener('mouseenter', () => {
            hoverBox.classList.add('is-visible');
        });
        section.addEventListener('mouseleave', () => {
            hoverBox.classList.remove('is-visible');
        });
    });
}

/* ---------- PLAYGROUND CURSOR EXPAND ---------- */
if (cursor && playground) {
    playground.addEventListener('mouseenter', () => {
        cursor.classList.add('portfolio-hover');
    });
    playground.addEventListener('mouseleave', () => {
        cursor.classList.remove('portfolio-hover');
    });
}

/* ---------- SERVICE ROW CURSOR ---------- */
serviceRows.forEach(row => {
    row.addEventListener('mouseenter', () => {
        cursor?.classList.add('service-hover');
    });
    row.addEventListener('mouseleave', () => {
        cursor?.classList.remove('service-hover');
    });
});

/* ---------- HELLO / TALK TOOLTIP ---------- */
if (talkEl && helloEl) {
    talkEl.style.left = '-200px';
    talkEl.style.top  = '-200px';

    helloEl.addEventListener('mouseenter', () => {
        talkEl.style.left = mouseX + 'px';
        talkEl.style.top  = mouseY + 'px';
        talkEl.classList.add('hello-hover');
    });
    helloEl.addEventListener('mouseleave', () => {
        talkEl.classList.remove('hello-hover');
    });
}

/* ---------- IMAGE STACK on "DETAILS" hover ---------- */
if (titleEl && images.length) {
    titleEl.addEventListener('mouseenter', () => {
        clearInterval(imgTimer);
        imgTimer = setInterval(() => {
            const img = images[imgIndex];

            /* Reset without transition */
            img.style.transition = 'none';
            img.style.opacity    = '0';
            img.style.transform  = 'translateY(60px) rotate(-4deg)';
            img.style.zIndex     = zCtr++;

            /* Force reflow */
            void img.offsetHeight;

            /* Animate in */
            img.style.transition = 'opacity 0.22s ease, transform 0.22s ease';
            img.style.opacity    = '1';
            img.style.transform  = 'translateY(0) rotate(0deg)';

            imgIndex = (imgIndex + 1) % images.length;
        }, 260);
    });

    titleEl.addEventListener('mouseleave', () => {
        clearInterval(imgTimer);
        images.forEach(img => {
            img.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
            img.style.opacity    = '0';
            img.style.transform  = 'translateY(60px) rotate(-4deg)';
        });
        imgIndex = 0;
        zCtr     = 1;
    });
}

/* ---------- SCROLL REVEAL ---------- */
function setupReveal() {
    const items = document.querySelectorAll('.b4 h3, .b5 h3, .b7 > h3, .brands svg, .foot1 h3, .foot2 h3');
    items.forEach(el => el.classList.add('reveal'));

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}
setupReveal();

/* ---------- VIDEO STRIP EXPAND (footer vids) ---------- */
/* Already handled in CSS via flex hover — no JS needed */

/* ---------- FOOTER LOGO PARALLAX ---------- */
(function footerParallax() {
    const footLogo = document.querySelector('.footer-section');
    if (!footLogo) return;

    window.addEventListener('scroll', () => {
        const rect = footLogo.getBoundingClientRect();
        const vh   = window.innerHeight;
        const progress = Math.max(0, Math.min(1, 1 - rect.bottom / (vh + rect.height)));
        const spans = footLogo.querySelectorAll('.foot-logo span');
        spans.forEach((s, i) => {
            const dir = i % 2 === 0 ? 1 : -1;
            s.style.transform = `scaleY(1.2) translateX(${dir * progress * 24}px)`;
        });
    }, { passive: true });
})();
// Typing effect
const phrases = ["Data Scientist", "Data Analyst", "Machine Learning Enthusiast"]; 
const typingElement = document.getElementById("typing-text");
let phraseIndex = 0;
let letterIndex = 0;
let isDeleting = false;

function typeEffect() {
    if (!typingElement) return;
    const currentPhrase = phrases[phraseIndex];
    const currentText = typingElement.textContent;

    if (!isDeleting) {
        typingElement.textContent = currentPhrase.substring(0, letterIndex + 1);
        letterIndex++;
        if (letterIndex === currentPhrase.length) {
            isDeleting = true;
            setTimeout(typeEffect, 2000);
            return;
        }
    } else {
        typingElement.textContent = currentPhrase.substring(0, letterIndex - 1);
        letterIndex--;
        if (letterIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
        }
    }

    const speed = isDeleting ? 40 : 100;
    setTimeout(typeEffect, speed);
}

document.addEventListener("DOMContentLoaded", typeEffect);

// Active navigation link update on scroll
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links li a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= (sectionTop - 150)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// Modal Logic
const previewBtns = document.querySelectorAll('.preview-btn');
const closeBtns = document.querySelectorAll('.close-btn');
const modals = document.querySelectorAll('.modal');

previewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Prevent project card flip if clicking the button
        e.stopPropagation();
        const modalId = btn.getAttribute('data-modal');
        document.getElementById(modalId).classList.add('show');
    });
});

closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        btn.closest('.modal').classList.remove('show');
    });
});

window.addEventListener('click', (e) => {
    modals.forEach(modal => {
        // Close if click is on the dark background overlay, not the content
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});
// CardSwap Logic for Extracurricular
document.addEventListener('DOMContentLoaded', () => {
    const containers = document.querySelectorAll('.ec-wrapper');
    if (containers.length === 0) return;

    // Load GSAP dynamically if not present (fallback)
    if (typeof gsap === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
        script.onload = initCardSwaps;
        document.head.appendChild(script);
    } else {
        initCardSwaps();
    }

    function initCardSwaps() {
        containers.forEach(wrapper => {
            const cards = wrapper.querySelectorAll('.ec-card');
            const items = wrapper.querySelectorAll('.ec-item');
            if (cards.length === 0 || items.length === 0) return;

            let order = Array.from({ length: cards.length }, (_, i) => i);
            const cardDistance = 25;
            const verticalDistance = 30;
            const skewAmount = 6;
            const delay = 4000;
            let intervalId;

            const config = {
                ease: window.gsap.parseEase ? 'elastic.out(0.6,0.9)' : 'power1.inOut',
                durDrop: 1.2,
                durMove: 1.2,
                durReturn: 1.2,
                promoteOverlap: 0.9,
                returnDelay: 0.05
            };

            const makeSlot = (i, total) => ({
                x: i * cardDistance - 20,
                y: -i * verticalDistance + 50,
                z: -i * cardDistance * 1.5,
                zIndex: total - i
            });

            const placeNow = (el, slot) => {
                gsap.set(el, {
                    x: slot.x,
                    y: slot.y,
                    z: slot.z,
                    xPercent: -50,
                    yPercent: -50,
                    skewY: skewAmount,
                    transformOrigin: 'center center',
                    zIndex: slot.zIndex,
                    force3D: true
                });
            };

            cards.forEach((card, i) => {
                placeNow(card, makeSlot(i, cards.length));
            });

            const swap = () => {
                if (order.length < 2) return;

                const front = order[0];
                const rest = order.slice(1);
                const elFront = cards[front];
                const tl = gsap.timeline();

                tl.to(elFront, {
                    y: '+=300',
                    duration: config.durDrop,
                    ease: config.ease
                });

                tl.addLabel('promote', `-=${config.durDrop * config.promoteOverlap}`);
                rest.forEach((idx, i) => {
                    const el = cards[idx];
                    const slot = makeSlot(i, cards.length);
                    tl.set(el, { zIndex: slot.zIndex }, 'promote');
                    tl.to(el, {
                        x: slot.x,
                        y: slot.y,
                        z: slot.z,
                        duration: config.durMove,
                        ease: config.ease
                    }, `promote+=${i * 0.15}`);
                });

                const backSlot = makeSlot(cards.length - 1, cards.length);
                tl.addLabel('return', `promote+=${config.durMove * config.returnDelay}`);
                tl.call(() => {
                    gsap.set(elFront, { zIndex: backSlot.zIndex });
                }, undefined, 'return');
                
                tl.to(elFront, {
                    x: backSlot.x,
                    y: backSlot.y,
                    z: backSlot.z,
                    duration: config.durReturn,
                    ease: config.ease
                }, 'return');

                tl.call(() => {
                    order.push(order.shift());
                    updateActiveItem(order[0]);
                });
            };

            const updateActiveItem = (activeIndex) => {
                items.forEach((item, index) => {
                    if (index === activeIndex) {
                        item.classList.add('active');
                    } else {
                        item.classList.remove('active');
                    }
                });
            };

            const goTo = (index) => {
                if (order[0] === index) return;
                clearInterval(intervalId);
                // Simple fast forward
                let count = 0;
                while(order[0] !== index && count < cards.length) {
                    order.push(order.shift());
                    count++;
                }
                
                cards.forEach((card, i) => {
                    const idx = order.indexOf(i);
                    const slot = makeSlot(idx, cards.length);
                    gsap.to(card, {
                        x: slot.x,
                        y: slot.y,
                        z: slot.z,
                        zIndex: slot.zIndex,
                        duration: 0.5,
                        ease: 'power2.out'
                    });
                });
                updateActiveItem(index);
                intervalId = setInterval(swap, delay);
            };

            items.forEach((item, index) => {
                item.addEventListener('click', () => goTo(index));
            });

            wrapper.addEventListener('mouseenter', () => clearInterval(intervalId));
            wrapper.addEventListener('mouseleave', () => {
                clearInterval(intervalId);
                intervalId = setInterval(swap, delay);
            });

            intervalId = setInterval(swap, delay);
        });
    }
});

// Adding Stars Background
document.addEventListener("DOMContentLoaded", () => {
    // Generate Stars Canvas
    const canvas = document.createElement("canvas");
    canvas.id = "starsCanvas";
    Object.assign(canvas.style, {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        pointerEvents: "none",
        background: "transparent"
    });
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let width, height;
    
    // Config: Matches Portfolio's React Stars color "#f272c8" and sphere generation
    const STAR_COUNT = 1500; 
    const stars = [];

    for (let i = 0; i < STAR_COUNT; i++) {
        const r = 800 * Math.cbrt(Math.random()); 
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);
        
        stars.push({
            x: r * Math.sin(phi) * Math.cos(theta),
            y: r * Math.sin(phi) * Math.sin(theta),
            z: r * Math.cos(phi),
            size: Math.random() * 1.5 + 0.5
        });
    }

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    window.addEventListener("resize", resize);
    resize();

    let angleX = 0;
    let angleY = 0;

    function animateStars() {
        requestAnimationFrame(animateStars);
        ctx.clearRect(0, 0, width, height);

        // Rotation speeds mimicking React delta / 15 and delta / 20
        angleX += 0.0005; 
        angleY += 0.0007;

        const cx = Math.cos(angleX);
        const sx = Math.sin(angleX);
        const cy = Math.cos(angleY);
        const sy = Math.sin(angleY);

        ctx.fillStyle = "#ffffff";

        for (let i = 0; i < STAR_COUNT; i++) {
            let star = stars[i];

            // 3D rotation Y
            let x1 = star.x * cy + star.z * sy;
            let z1 = -star.x * sy + star.z * cy;

            // 3D rotation X
            let y1 = star.y * cx - z1 * sx;
            let z2 = star.y * sx + z1 * cx;

            let fov = 1000;
            let distance = fov + z2 + 800; // push the sphere back

            if (distance <= 0) continue; // Behind camera

            let scale = fov / distance;
            let px = x1 * scale + width / 2;
            let py = y1 * scale + height / 2;
            
            // Draw only if in viewport
            if (px >= 0 && px <= width && py >= 0 && py <= height) {
                // Fade out stars far away
                let alpha = Math.max(0.1, Math.min(1, 1 - (z2 + 800) / 2000));
                ctx.globalAlpha = alpha;
                
                ctx.beginPath();
                ctx.arc(px, py, star.size * scale, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1; // Reset alpha
    }
    animateStars();
});

// Magic Bento Integration
document.addEventListener("DOMContentLoaded", () => {
    const targetSelectors = [
        '.skills-card',
        '.card-front',
        '.card-back',
        '.exp-card',
        '.timeline-content',
        '.contact-box',
        '.cert-card'
    ];

    const cards = [];
    targetSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('magic-bento-card');
            cards.push(el);
        });
    });

    if (cards.length === 0) return;

    // Global spotlight logic
    const spotlightRadius = 400;
    const spotlight = document.createElement('div');
    spotlight.style.cssText = `
      position: fixed;
      width: 800px;
      height: 800px;
      border-radius: 50%;
      pointer-events: none;
      background: radial-gradient(circle,
        rgba(132, 0, 255, 0.15) 0%,
        rgba(132, 0, 255, 0.08) 15%,
        rgba(132, 0, 255, 0.04) 25%,
        rgba(132, 0, 255, 0.02) 40%,
        rgba(132, 0, 255, 0.01) 65%,
        transparent 70%
      );
      z-index: 200;
      opacity: 0;
      transform: translate(-50%, -50%);
      mix-blend-mode: screen;
      transition: opacity 0.3s;
    `;
    document.body.appendChild(spotlight);

    document.addEventListener('mousemove', (e) => {
        spotlight.style.left = e.clientX + 'px';
        spotlight.style.top = e.clientY + 'px';

        let minDistance = Infinity;
        const proximity = spotlightRadius * 0.5;
        const fadeDistance = spotlightRadius * 0.75;
        let mouseInsideAny = false;

        cards.forEach((card) => {
            const rect = card.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY) - Math.max(rect.width, rect.height) / 2;
            const effectiveDistance = Math.max(0, distance);
            minDistance = Math.min(minDistance, effectiveDistance);
            
            if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
                mouseInsideAny = true;
            }

            let glowIntensity = 0;
            if (effectiveDistance <= proximity) {
                glowIntensity = 1;
            } else if (effectiveDistance <= fadeDistance) {
                glowIntensity = (fadeDistance - effectiveDistance) / (fadeDistance - proximity);
            }

            const relativeX = ((e.clientX - rect.left) / rect.width) * 100;
            const relativeY = ((e.clientY - rect.top) / rect.height) * 100;
            
            card.style.setProperty('--glow-x', `${relativeX}%`);
            card.style.setProperty('--glow-y', `${relativeY}%`);
            card.style.setProperty('--glow-intensity', glowIntensity);
        });

        if (!mouseInsideAny) {
            spotlight.style.opacity = '0';
            cards.forEach(card => card.style.setProperty('--glow-intensity', '0'));
        } else {
            const targetOpacity = minDistance <= proximity ? 0.8 : minDistance <= fadeDistance ? ((fadeDistance - minDistance) / (fadeDistance - proximity)) * 0.8 : 0;
            spotlight.style.opacity = targetOpacity;
        }
    });

    document.addEventListener('mouseleave', () => {
        spotlight.style.opacity = '0';
        cards.forEach(card => card.style.setProperty('--glow-intensity', '0'));
    });

    // Particles and Click Ripple
    cards.forEach(card => {
        card.addEventListener('click', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const maxDistance = Math.max(
                Math.hypot(x, y), Math.hypot(x - rect.width, y),
                Math.hypot(x, y - rect.height), Math.hypot(x - rect.width, y - rect.height)
            );
            
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                width: ${maxDistance * 2}px;
                height: ${maxDistance * 2}px;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(132,0,255, 0.4) 0%, rgba(132,0,255, 0.2) 30%, transparent 70%);
                left: ${x - maxDistance}px;
                top: ${y - maxDistance}px;
                pointer-events: none;
                z-index: 1000;
                transform: scale(0);
                opacity: 1;
                transition: transform 0.8s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.8s ease-out;
            `;
            card.appendChild(ripple);
            requestAnimationFrame(() => {
                ripple.style.transform = 'scale(1)';
                ripple.style.opacity = '0';
            });
            setTimeout(() => ripple.remove(), 800);
        });

        let hoverInterval;
        card.addEventListener('mouseenter', () => {
            card.classList.add('active-hover');
            hoverInterval = setInterval(() => {
                const rect = card.getBoundingClientRect();
                const p = document.createElement('div');
                const pX = Math.random() * rect.width;
                const pY = Math.random() * rect.height;
                p.style.cssText = `
                    position: absolute; width: 4px; height: 4px; border-radius: 50%;
                    background: rgba(132,0,255,1); box-shadow: 0 0 6px rgba(132,0,255,0.6);
                    left: ${pX}px; top: ${pY}px; pointer-events: none; z-index: 100;
                    transform: scale(0); opacity: 0;
                    transition: all 2s ease-out;
                `;
                card.appendChild(p);
                requestAnimationFrame(() => {
                    const moveX = (Math.random() - 0.5) * 100;
                    const moveY = (Math.random() - 0.5) * 100;
                    p.style.transform = `translate(${moveX}px, ${moveY}px) scale(1)`;
                    p.style.opacity = '0.3';
                });
                setTimeout(() => {
                    p.style.opacity = '0';
                    p.style.transform = p.style.transform.replace('scale(1)', 'scale(0)');
                    setTimeout(() => p.remove(), 500);
                }, 1500);
            }, 300);
        });

        card.addEventListener('mouseleave', () => {
            card.classList.remove('active-hover');
            clearInterval(hoverInterval);
        });
    });
});

// Lenis Smooth Scroll Integration
document.addEventListener("DOMContentLoaded", () => {
    const lenisScript = document.createElement('script');
    lenisScript.src = "https://unpkg.com/lenis@1.1.18/dist/lenis.min.js";
    lenisScript.onload = () => {
        const lenis = new Lenis({
            autoRaf: true,
            duration: 1.5, 
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 1.2
        });

        // Custom Anchor Scrolling behavior to replace CSS native
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (targetId && targetId !== "#") {
                    e.preventDefault();
                    lenis.scrollTo(targetId, { offset: -80, duration: 1.5 });
                }
            });
        });
    };
    document.head.appendChild(lenisScript);
});

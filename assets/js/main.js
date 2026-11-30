const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  window.addEventListener("hashchange", closeNav);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNav();
    }
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));

const parallaxItems = document.querySelectorAll(".parallax");
const updateParallax = () => {
  const scrollY = window.scrollY || 0;
  parallaxItems.forEach((item) => {
    const speed = Number(item.dataset.speed || 0);
    item.style.translate = `0 ${Math.round(scrollY * speed)}px`;
  });
};

window.addEventListener("scroll", updateParallax, { passive: true });
updateParallax();

// Registration closed on 2026-11-08. Space reports use their separate link.
document.querySelectorAll('[data-registration-cta]').forEach((link) => {
  link.textContent = '参加申し込みは終了しました';
  link.removeAttribute('href');
  link.setAttribute('aria-disabled', 'true');
  link.setAttribute('tabindex', '-1');
  link.classList.add('is-disabled');
});

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector(".contact-form-status");
  const defaultButtonLabel = submitButton?.innerHTML || "送信する";

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity() || !submitButton || !status) {
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "送信中…";
    status.className = "contact-form-status";
    status.textContent = "";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("Form submission failed");
      }

      contactForm.reset();
      status.classList.add("is-success");
      status.textContent = "お問い合わせを送信しました。ありがとうございました。";
    } catch (error) {
      status.classList.add("is-error");
      status.textContent = "送信できませんでした。時間をおいて、もう一度お試しください。";
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = defaultButtonLabel;
    }
  });
}

// Draw one continuous outline, fitting complete waves between rounded corners.
const wavePanels = document.querySelectorAll('.poster-paper, .poster-pop-inner');
const drawWavePanel = (panel) => {
  const { width: w, height: h } = panel.getBoundingClientRect();
  if (!w || !h) return;
  const inset = 3, corner = 28, depth = 12;
  let d = `M ${corner} ${inset}`;
  const edge = (length, point) => {
    const count = Math.max(1, Math.round(length / 80));
    const step = length / count;
    const p = (s, v) => point(s, v).join(' ');
    for (let i = 0; i < count; i++) {
      const s = i * step;
      d += ` C ${p(s + step * .25, 0)} ${p(s + step * .25, depth)} ${p(s + step * .5, depth)}`;
      d += ` C ${p(s + step * .75, depth)} ${p(s + step * .75, 0)} ${p(s + step, 0)}`;
    }
  };
  edge(w - 2 * corner, (s,v) => [corner+s,inset+v]);
  d += ` Q ${w-inset} ${inset} ${w-inset} ${corner}`;
  edge(h - 2 * corner, (s,v) => [w-inset-v,corner+s]);
  d += ` Q ${w-inset} ${h-inset} ${w-corner} ${h-inset}`;
  edge(w - 2 * corner, (s,v) => [w-corner-s,h-inset-v]);
  d += ` Q ${inset} ${h-inset} ${inset} ${h-corner}`;
  edge(h - 2 * corner, (s,v) => [inset+v,h-corner-s]);
  d += ` Q ${inset} ${inset} ${corner} ${inset} Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path fill="white" d="${d}"/></svg>`;
  panel.style.setProperty('--wave-outline', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
};
if ('ResizeObserver' in window) {
  const waveObserver = new ResizeObserver(entries => entries.forEach(entry => drawWavePanel(entry.target)));
  wavePanels.forEach(panel => {drawWavePanel(panel);waveObserver.observe(panel);});
} else {
  wavePanels.forEach(drawWavePanel);
  window.addEventListener('resize', () => wavePanels.forEach(drawWavePanel));
}

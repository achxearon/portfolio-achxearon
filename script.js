gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroName = document.querySelector(".hero-name");
const heroNameText = "</achxearon>";
function updateElementMetrics(element) {
  const { width, height } = element.getBoundingClientRect();
  element.dataset.metrics = `${element.dataset.metricLabel} ${Math.round(width)} × ${Math.round(height)} px`;
}
const metricResizeObserver = new ResizeObserver((entries) => {
  entries.forEach(({ target }) => updateElementMetrics(target));
});
function enableMetricOutline(element, label) {
  element.classList.add("metric-outline");
  element.dataset.metricLabel = label;
  element.addEventListener("pointerenter", () => updateElementMetrics(element));
  metricResizeObserver.observe(element);
}
enableMetricOutline(heroName, "user");

function renderHeroName(count) {
  const fragment = document.createDocumentFragment();
  Array.from(heroNameText.slice(0, count)).forEach((character) => {
    const letter = document.createElement("span");
    letter.className = "name-character";
    letter.textContent = character;
    fragment.append(letter);
  });
  heroName.replaceChildren(fragment);
}

renderHeroName(reduceMotion ? heroNameText.length : 0);

const siteHeader = document.querySelector(".site-header");
function updateHeaderVisibility() {
  siteHeader.classList.toggle("is-visible", window.scrollY > 24);
}
window.addEventListener("scroll", updateHeaderVisibility, { passive: true });
updateHeaderVisibility();

if (!reduceMotion) {
  let scrollY = window.scrollY;
  let pointerX = 0;
  let pointerY = 0;
  let frameId = 0;

  function renderTopoParallax() {
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollRange > 0 ? scrollY / scrollRange : 0;
    const scrollOffset = -progress * 48;
    document.documentElement.style.setProperty("--topo-x", `${pointerX * 14}px`);
    document.documentElement.style.setProperty("--topo-y", `${scrollOffset + pointerY * 10}px`);
    frameId = 0;
  }

  function requestTopoRender() {
    if (!frameId) frameId = window.requestAnimationFrame(renderTopoParallax);
  }

  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;
    requestTopoRender();
  }, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
    requestTopoRender();
  }, { passive: true });
  window.addEventListener("resize", requestTopoRender);
  requestTopoRender();

}

function prepareHeadingTyping(root) {
  root.querySelectorAll("h2, .card h3").forEach((heading) => {
    if (heading.dataset.typingReady) return;
    const text = heading.textContent.trim();
    heading.setAttribute("aria-label", text);
    heading.textContent = "";
    const label = document.createElement("span");
    label.className = "heading-label";
    enableMetricOutline(label, `h${heading.tagName.slice(1)}`);
    Array.from(text).forEach((character) => {
      const span = document.createElement("span");
      span.className = "heading-character";
      span.setAttribute("aria-hidden", "true");
      span.textContent = character === " " ? "\u00a0" : character;
      label.append(span);
    });
    heading.append(label);
    heading.dataset.typingReady = "true";
  });
}

function animateHeadingTyping(root) {
  root.querySelectorAll("[data-typing-ready]").forEach((heading) => {
    const characters = heading.querySelectorAll(".heading-character");
    gsap.set(characters, { autoAlpha: 0, filter: "blur(5px)" });
    gsap.to(characters, {
      autoAlpha: 1,
      filter: "blur(0px)",
      duration: 0.08,
      stagger: 0.045,
      scrollTrigger: {
        trigger: heading,
        start: "top 85%",
        toggleActions: "play none none reverse",
      },
    });
  });
}

function animateScrollReveal(targets, trigger, stagger = 0.08) {
  if (reduceMotion || !targets.length) return null;

  return gsap.fromTo(targets, {
    autoAlpha: 0,
    y: 24,
    filter: "blur(8px)",
  }, {
    autoAlpha: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 0.65,
    stagger,
    ease: "power3.out",
    scrollTrigger: {
      trigger,
      start: "top 88%",
      toggleActions: "play none none reverse",
    },
  });
}

prepareHeadingTyping(document);
let projectReveal;
animateScrollReveal(gsap.utils.toArray(".skill-list li"), ".skills", 0.07);
animateScrollReveal(gsap.utils.toArray(".contact > p"), ".contact");
projectReveal = animateScrollReveal(Array.from(document.querySelectorAll(".track .card")), ".projects", 0.12);

const typedEl = document.querySelector(".about p");
const fullText = typedEl.textContent.trim();
typedEl.setAttribute("aria-label", fullText);
const typedSpan = document.createElement("span");
const restSpan = document.createElement("span");
typedSpan.className = "typed";
restSpan.className = "rest";
restSpan.setAttribute("aria-hidden", "true");
typedEl.textContent = "";
typedEl.append(typedSpan, restSpan);
const renderTyped = (n) => {
  typedSpan.textContent = fullText.slice(0, n);
  restSpan.textContent = fullText.slice(n);
};
renderTyped(reduceMotion ? fullText.length : 0);
if (!reduceMotion) typedSpan.style.filter = "blur(6px)";

const track = document.querySelector(".track");
const comingSoonCard = track.querySelector(".coming-soon-card");
const GITHUB_USER = "achxearon";

function makeProjectCard(repo) {
  const card = document.createElement("article");
  card.className = "card";

  const preview = document.createElement("div");
  preview.className = "project-preview";
  const image = document.createElement("img");
  const isRoomScheduler = repo.name === "room-scheduler";
  const isDiscordPresence = repo.name.toLowerCase() === "custom-discord-presence-script";
  const isPortfolio = repo.name.toLowerCase().includes("portfolio");
  if (isRoomScheduler || isDiscordPresence || isPortfolio) {
    preview.classList.add("wide-banner-preview");
  }
  image.src = isRoomScheduler
    ? "assets/room-scheduler-banner.svg"
    : isDiscordPresence
      ? `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/banner.svg`
      : isPortfolio
        ? "assets/portfolio-banner.svg"
        : `https://opengraph.githubassets.com/1/${repo.full_name}`;
  image.alt = `${repo.name} project preview`;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    image.hidden = true;
  }, { once: true });
  preview.append(image);

  const heading = document.createElement("h3");
  heading.textContent = repo.name;
  const description = document.createElement("p");
  description.textContent = repo.description || "No description provided.";
  const meta = document.createElement("span");
  meta.className = "meta";
  meta.textContent = [repo.language, repo.stargazers_count ? `★ ${repo.stargazers_count}` : null]
    .filter(Boolean).join("  |  ");

  const link = document.createElement("a");
  link.href = repo.html_url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View on GitHub";
  card.append(preview, heading, description, meta, link);
  return card;
}

let projectLoop;
let projectLoopResizeTimeout;
let projectLoopCards = Array.from(track.children);

function setupProjectLoop() {
  projectLoop?.kill();
  track.querySelectorAll(".project-card-clone").forEach((card) => card.remove());
  gsap.set(track, { x: 0 });

  if (reduceMotion || window.matchMedia("(max-width: 640px)").matches || projectLoopCards.length < 2) return;

  const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
  const loopDistance = projectLoopCards.reduce((distance, card) => distance + card.offsetWidth + gap, 0);
  let cloneIndex = 0;
  while (track.scrollWidth < window.innerWidth + loopDistance) {
    const clone = projectLoopCards[cloneIndex % projectLoopCards.length].cloneNode(true);
    clone.classList.add("project-card-clone");
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((element) => {
      element.setAttribute("tabindex", "-1");
    });
    track.append(clone);
    cloneIndex += 1;
  }

  projectLoop = gsap.to(track, {
    x: -loopDistance,
    duration: loopDistance / 36,
    ease: "none",
    repeat: -1,
  });
}

setupProjectLoop();
track.addEventListener("pointerenter", () => projectLoop?.pause());
track.addEventListener("pointerleave", () => projectLoop?.play());
track.addEventListener("focusin", () => projectLoop?.pause());
track.addEventListener("focusout", (event) => {
  if (!track.contains(event.relatedTarget)) projectLoop?.play();
});

fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`)
  .then((response) => {
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    return response.json();
  })
  .then((repos) => {
    const projects = repos.filter((repo) => !repo.fork && repo.name !== GITHUB_USER);
    const featuredIndex = projects.findIndex(
      (repo) => repo.name.toLowerCase() === "custom-discord-presence-script",
    );
    if (featuredIndex !== -1) projects.unshift(projects.splice(featuredIndex, 1)[0]);
    projects.splice(8);
    if (!projects.length) return;
    track.replaceChildren(...projects.map(makeProjectCard), comingSoonCard);
    prepareHeadingTyping(track);
    projectLoopCards = Array.from(track.children);
    setupProjectLoop();
    if (!reduceMotion) {
      animateHeadingTyping(track);
      projectReveal?.scrollTrigger?.kill();
      projectReveal?.kill();
      projectReveal = animateScrollReveal(projectLoopCards, ".projects", 0.12);
    }
  })
  .catch((error) => {
    console.error("Could not load GitHub projects.", error);
  });

window.addEventListener("resize", () => {
  if (reduceMotion || !projectLoopCards.length) return;
  window.clearTimeout(projectLoopResizeTimeout);
  projectLoopResizeTimeout = window.setTimeout(setupProjectLoop, 120);
});

if (!reduceMotion) {
  animateHeadingTyping(document);

  const nameTyping = { characters: 0 };
  const nameIntro = gsap.timeline();
  nameIntro.to(nameTyping, {
    characters: heroNameText.length,
    duration: 0.75,
    ease: "none",
    onUpdate: () => renderHeroName(Math.round(nameTyping.characters)),
  });
  nameIntro.to(heroName, {
    autoAlpha: 0,
    duration: 0.06,
    ease: "none",
    repeat: 9,
    yoyo: true,
  }, "<");

  gsap.fromTo(".hero-title", { yPercent: 0 }, {
    yPercent: -35,
    ease: "none",
    immediateRender: false,
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.fromTo(".hero-copy", { opacity: 1 }, {
    opacity: 0.2,
    ease: "none",
    immediateRender: false,
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  const typing = { n: 0 };
  gsap.to(typing, {
    n: fullText.length,
    ease: "none",
    onUpdate: () => {
      renderTyped(Math.round(typing.n));
      typedSpan.style.filter = `blur(${6 * (1 - typing.n / fullText.length)}px)`;
    },
    scrollTrigger: {
      trigger: typedEl,
      start: "top 85%",
      end: "top 45%",
      scrub: 0.3,
    },
  });
}

/* Progressive enhancement: content is visible by default and only
   animated when this file runs. */
window.__achxPortfolioReady = true;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll(".reveal");

/* Run a short console boot sequence on every page load, unless motion is reduced. */
const introSequence = document.querySelector("[data-intro-sequence]");

if (introSequence) {
  const bootMessages = [
    "Calibrating pixels",
    "Checking the display",
    "Warming up the cursor",
    "Counting the sections",
    "Locating the any key",
    "Tuning the contrast"
  ];
  const bootChoices = [...bootMessages];
  introSequence.querySelectorAll("[data-boot-message]").forEach((message) => {
    const index = Math.floor(Math.random() * bootChoices.length);
    message.textContent = bootChoices.splice(index, 1)[0];
  });

  window.history.scrollRestoration = "manual";
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });

  if (reduceMotion) {
    introSequence.hidden = true;
  } else {
    introSequence.hidden = false;

    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      introSequence.classList.add("is-visible", "is-playing");

      window.setTimeout(() => {
        introSequence.classList.add("is-exiting");
        window.setTimeout(() => {
          introSequence.hidden = true;
          document.dispatchEvent(new Event("portfolio:intro-done"));
        }, 300);
      }, 1800);
    });
  }
}

/* Show the hovered title's live dimensions, like a small inspect overlay. */
const measuredHeadings = document.querySelectorAll(
  ".hero h1 .typed-text, .section-head h2, .contact-panel h2"
);

measuredHeadings.forEach((heading) => {
  heading.addEventListener("pointerenter", () => {
    const { width, height } = heading.getBoundingClientRect();
    const label = heading.matches(".hero h1 .typed-text")
      ? "span.typed-text"
      : heading.tagName.toLowerCase();
    heading.dataset.hoverLabel = `${label} ${Math.round(width)} × ${Math.round(height)}`;
  });
});

/* Type the hero name once, leaving a blinking caret behind. */
const typedName = document.querySelector(".typed-text");
if (typedName) {
  const fullName = typedName.dataset.text || typedName.textContent;
  typedName.classList.add("is-typed");

  if (!reduceMotion) {
    const characters = Array.from(fullName);
    let typedIndex = 0;
    typedName.textContent = "";

    const burstNamePixels = () => {
      const bounds = typedName.getBoundingClientRect();
      if (!bounds.width) return;

      const burst = document.createElement("span");
      burst.className = "name-pixel-burst";
      burst.setAttribute("aria-hidden", "true");
      burst.style.left = `${bounds.left}px`;
      burst.style.top = `${bounds.top}px`;
      burst.style.width = `${bounds.width}px`;
      burst.style.height = `${bounds.height}px`;

      const palette = ["#22d3ee", "#818cf8", "#a5b4fc", "#f4f4f6"];
      for (let index = 0; index < 16; index += 1) {
        const pixel = document.createElement("i");
        const angle = (Math.PI * 2 * index) / 16 + Math.random() * 0.4;
        const distance = 16 + Math.random() * 38;
        pixel.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
        pixel.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
        pixel.style.left = `${(bounds.width * (index + 0.5)) / 16}px`;
        pixel.style.top = `${bounds.height / 2}px`;
        pixel.style.background = palette[index % palette.length];
        burst.append(pixel);
      }

      document.body.append(burst);
      window.setTimeout(() => burst.remove(), 800);
    };

    const beginTyping = () => {
      const typeNext = () => {
        const character = document.createElement("span");
        character.className = "type-char";
        character.textContent = characters[typedIndex];
        typedName.append(character);
        typedIndex += 1;
        if (typedIndex < characters.length) {
          window.setTimeout(typeNext, 50);
        } else {
          burstNamePixels();
        }
      };
      typeNext();
    };

    if (introSequence && !introSequence.hidden) {
      document.addEventListener("portfolio:intro-done", () => {
        window.setTimeout(beginTyping, 80);
      }, { once: true });
    } else {
      window.setTimeout(beginTyping, 350);
    }
  }
}

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  revealElements.forEach((element) => revealObserver.observe(element));
}

/* Highlight the navigation link for the section in view. */
const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && navSections.length) {
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

  navSections.forEach((section) => spyObserver.observe(section));
}

/* Drift the topographic backdrop slowly as the page scrolls. */
const topoBackground = document.querySelector(".topo-background");

if (topoBackground && !reduceMotion) {
  let parallaxFrame = 0;

  const updateParallax = () => {
    parallaxFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    const shift = -progress * window.innerHeight * 0.09;
    topoBackground.style.setProperty("--parallax", `${shift.toFixed(1)}px`);
  };

  const requestParallax = () => {
    if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateParallax);
  };

  window.addEventListener("scroll", requestParallax, { passive: true });
  window.addEventListener("resize", requestParallax);
  updateParallax();
}

/* Live GitHub contribution calendar, cached briefly. */
const calendarRoot = document.querySelector("[data-github-calendar]");

if (calendarRoot) {
  const calendarGrid = calendarRoot.querySelector("[data-calendar-grid]");
  const calendarMonths = calendarRoot.querySelector("[data-calendar-months]");
  const calendarScroll = calendarRoot.querySelector(".calendar-scroll");
  const calendarLabel = calendarRoot.querySelector("[data-calendar-label]");
  const calendarUpdated = calendarRoot.querySelector("[data-calendar-updated]");
  const calendarTotal = calendarRoot.querySelector("[data-calendar-total]");
  const calendarFallback = calendarRoot.querySelector("[data-calendar-fallback]");
  const user = calendarRoot.dataset.user || "achxearon";
  const cacheKey = `gh-calendar:v1:${user}`;
  const cacheTtl = 10 * 60 * 1000;
  const monthName = (date) => date.toLocaleDateString(undefined, { month: "short" });
  const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const relativeTime = (iso) => {
    const then = new Date(iso).getTime();
    if (!Number.isFinite(then)) return "";
    const seconds = Math.round((Date.now() - then) / 1000);
    if (seconds < 45) return "just now";
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.round(hours / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  };

  const renderCalendar = (contributions, total, savedAt) => {
    const days = contributions
      .filter((day) => day && typeof day.date === "string")
      .sort((a, b) => a.date.localeCompare(b.date));

    calendarGrid.textContent = "";
    calendarMonths.textContent = "";

    if (!days.length) {
      calendarRoot.classList.add("is-offline");
      calendarLabel.textContent = "Contribution data unavailable";
      calendarUpdated.textContent = "";
      calendarFallback.hidden = false;
      return;
    }

    const first = new Date(`${days[0].date}T00:00:00`);
    const offset = Number.isFinite(first.getTime()) ? first.getDay() : 0;

    const cells = Array.from({ length: offset }, () => null);
    days.forEach((day) => cells.push(day));
    while (cells.length % 7 !== 0) cells.push(null);

    const weeks = cells.length / 7;
    calendarRoot.style.setProperty("--weeks", String(weeks));

    const gridFragment = document.createDocumentFragment();
    cells.forEach((day) => {
      const cell = document.createElement("span");
      cell.className = "calendar-cell";
      cell.setAttribute("aria-hidden", "true");

      if (!day) {
        cell.classList.add("is-empty");
      } else {
        const level = Number.isFinite(day.level) ? Math.max(0, Math.min(4, day.level)) : 0;
        const count = Number.isFinite(day.count) ? day.count : 0;
        cell.classList.add(`level-${level}`);
        cell.title = `${count} contribution${count === 1 ? "" : "s"} on ${formatDate(day.date)}`;
      }

      gridFragment.append(cell);
    });
    calendarGrid.append(gridFragment);

    const labels = new Map();
    labels.set(0, monthName(first));
    days.forEach((day, index) => {
      const date = new Date(`${day.date}T00:00:00`);
      if (!Number.isFinite(date.getTime()) || date.getDate() !== 1) return;
      const week = Math.floor((offset + index) / 7);
      if (!labels.has(week)) labels.set(week, monthName(date));
    });

    let lastWeek = -3;
    [...labels.entries()]
      .sort((a, b) => a[0] - b[0])
      .forEach(([week, name]) => {
        if (week - lastWeek < 3) return;
        const label = document.createElement("span");
        label.textContent = name;
        label.style.gridColumn = String(week + 1);
        calendarMonths.append(label);
        lastWeek = week;
      });

    const totalCount = Number.isFinite(total)
      ? total
      : days.reduce((sum, day) => sum + (Number.isFinite(day.count) ? day.count : 0), 0);

    calendarTotal.textContent = `${totalCount.toLocaleString()} contribution${totalCount === 1 ? "" : "s"} in the last year`;
    calendarGrid.setAttribute("aria-label", `GitHub contribution calendar: ${totalCount} contributions in the last year`);
    calendarLabel.textContent = "Live from GitHub";
    calendarUpdated.textContent = `Updated ${relativeTime(new Date(savedAt).toISOString())}`;
    calendarFallback.hidden = true;
    calendarRoot.classList.remove("is-offline");
    calendarRoot.classList.add("is-live");

    window.requestAnimationFrame(() => {
      if (calendarScroll.scrollWidth > calendarScroll.clientWidth) {
        calendarScroll.scrollLeft = calendarScroll.scrollWidth;
      }
    });
  };

  const readCache = () => {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (!raw) return null;
      const cached = JSON.parse(raw);
      if (!cached || !Array.isArray(cached.contributions)) return null;
      if (Date.now() - cached.savedAt > cacheTtl) return null;
      return cached;
    } catch {
      return null;
    }
  };

  const showOffline = () => {
    calendarRoot.classList.remove("is-live");
    calendarRoot.classList.add("is-offline");
    calendarLabel.textContent = "Contribution data unavailable";
    calendarUpdated.textContent = "";
    calendarFallback.hidden = false;
  };

  const loadCalendar = () => {
    calendarLabel.textContent = "Loading contribution calendar…";

    fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`, {
      headers: { Accept: "application/json" }
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Contribution API responded ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const contributions = Array.isArray(data.contributions) ? data.contributions : [];
        const total = data.total && Number.isFinite(data.total.lastYear) ? data.total.lastYear : null;
        const savedAt = Date.now();

        try {
          sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt, contributions, total }));
        } catch {
          /* Cache is optional. */
        }

        renderCalendar(contributions, total, savedAt);
      })
      .catch(showOffline);
  };

  const cached = readCache();
  if (cached) {
    renderCalendar(cached.contributions, cached.total, cached.savedAt);
  } else {
    loadCalendar();
  }
}

/* Small live local-time widget. */
const localClock = document.querySelector("[data-local-clock]");
const localZone = document.querySelector("[data-local-zone]");

if (localClock) {
  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const zoneFormatter = new Intl.DateTimeFormat(undefined, { timeZoneName: "short" });

  const updateClock = () => {
    const now = new Date();
    const zone = zoneFormatter.formatToParts(now).find((part) => part.type === "timeZoneName");
    localClock.dateTime = now.toISOString();
    localClock.textContent = timeFormatter.format(now);
    if (localZone) localZone.textContent = zone ? zone.value : "local";
  };

  updateClock();
  window.setInterval(updateClock, 30_000);
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

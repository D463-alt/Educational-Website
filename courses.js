/* ==========================================================================
   courses.js — course catalog data, search + category filter, detail modal
   ========================================================================== */

(function () {
  "use strict";

  const COURSES = [
    {
      id: "web-dev",
      title: "Web Development Fundamentals",
      category: "development",
      level: "Beginner",
      duration: "8 weeks",
      lessons: 42,
      rating: 4.8,
      tag: "01",
      summary: "HTML, CSS and JavaScript from first principles, building three real projects along the way.",
      description:
        "Start with semantic HTML and modern CSS layout (Flexbox and Grid), then move into JavaScript fundamentals: variables, DOM manipulation, events and fetches. You'll ship a portfolio site, a landing page, and a small interactive app.",
      instructor: "Priya Nathan"
    },
    {
      id: "python",
      title: "Python Programming Bootcamp",
      category: "development",
      level: "Beginner",
      duration: "10 weeks",
      lessons: 56,
      rating: 4.7,
      tag: "02",
      summary: "Core Python syntax, data structures, and automation scripts for everyday problems.",
      description:
        "Covers variables, control flow, functions, file handling and error handling, then applies them to automation scripts, basic web scraping, and a command-line project you design yourself.",
      instructor: "Marco Ibarra"
    },
    {
      id: "data-science",
      title: "Data Science with Python",
      category: "data",
      level: "Intermediate",
      duration: "12 weeks",
      lessons: 60,
      rating: 4.9,
      tag: "03",
      summary: "Pandas, NumPy and visualization, ending in a full exploratory-analysis capstone.",
      description:
        "Learn data cleaning, exploratory analysis and visualization with Pandas, NumPy and Matplotlib. The course closes with a capstone project analyzing a public dataset end to end, from raw CSV to a written report.",
      instructor: "Dr. Amara Chen"
    },
    {
      id: "ui-ux",
      title: "UI/UX Design Foundations",
      category: "design",
      level: "Beginner",
      duration: "6 weeks",
      lessons: 30,
      rating: 4.6,
      tag: "04",
      summary: "Wireframes, prototyping and usability testing using a real design brief.",
      description:
        "A hands-on introduction to user-centered design: research, wireframing, prototyping in Figma, and usability testing. You'll take one product brief from a rough sketch to a clickable prototype.",
      instructor: "Sofia Delgado"
    },
    {
      id: "marketing",
      title: "Digital Marketing Essentials",
      category: "business",
      level: "Beginner",
      duration: "5 weeks",
      lessons: 25,
      rating: 4.5,
      tag: "05",
      summary: "SEO, social strategy and analytics for planning a first marketing campaign.",
      description:
        "Covers search fundamentals, content and social strategy, email campaigns, and reading analytics dashboards. The final project is a full campaign plan for a product of your choice.",
      instructor: "Jonah Prescott"
    },
    {
      id: "cybersecurity",
      title: "Cybersecurity Basics",
      category: "development",
      level: "Intermediate",
      duration: "9 weeks",
      lessons: 38,
      rating: 4.7,
      tag: "06",
      summary: "Threats, safe coding practices, and hands-on labs in a sandboxed environment.",
      description:
        "Introduces common attack types (phishing, injection, XSS), safe coding habits, and network fundamentals. Weekly labs run in a sandboxed environment so you can see attacks and defenses firsthand.",
      instructor: "Elena Vasquez"
    },
    {
      id: "mobile-dev",
      title: "Mobile App Development",
      category: "development",
      level: "Intermediate",
      duration: "11 weeks",
      lessons: 50,
      rating: 4.6,
      tag: "07",
      summary: "Build and ship a cross-platform app from a single JavaScript codebase.",
      description:
        "Learn component-based UI, navigation, device APIs and state management, building toward a complete cross-platform app you can install on your own phone by the end of the course.",
      instructor: "Tomás Reyes"
    },
    {
      id: "cloud",
      title: "Cloud Computing Basics",
      category: "data",
      level: "Beginner",
      duration: "7 weeks",
      lessons: 34,
      rating: 4.5,
      tag: "08",
      summary: "Core concepts of compute, storage and deployment across major cloud providers.",
      description:
        "Explains compute, storage, and networking concepts that are common across providers, then walks through deploying a simple app to a live server with monitoring and basic cost awareness.",
      instructor: "Grace Lin"
    }
  ];

  const grid = document.querySelector("[data-course-grid]");
  if (!grid) return;

  const searchInput = document.querySelector("[data-course-search]");
  const filterButtons = document.querySelectorAll("[data-course-filter]");
  const emptyState = document.querySelector("[data-course-empty]");
  const modal = document.querySelector("[data-course-modal]");

  let activeFilter = "all";
  let activeQuery = "";

  function starString(rating) {
    const full = Math.round(rating);
    return "★".repeat(full) + "☆".repeat(5 - full);
  }

  function cardHTML(course) {
    return (
      '<article class="course-card reveal" data-id="' + course.id + '">' +
      '<div class="course-card-top">' +
      '<span class="course-tag">' + course.tag + '</span>' +
      '<span class="course-level">' + course.level + '</span>' +
      "</div>" +
      '<h3>' + course.title + "</h3>" +
      '<p class="course-summary">' + course.summary + "</p>" +
      '<div class="course-meta">' +
      '<span>' + course.duration + '</span>' +
      '<span>' + course.lessons + ' lessons</span>' +
      "</div>" +
      '<div class="course-rating" aria-label="Rating ' + course.rating + ' out of 5">' + starString(course.rating) + ' <b>' + course.rating.toFixed(1) + '</b></div>' +
      '<button class="btn btn-ghost btn-block btn-sm" type="button" data-view-course="' + course.id + '">View details</button>' +
      "</article>"
    );
  }

  function render() {
    const q = activeQuery.trim().toLowerCase();
    const filtered = COURSES.filter(function (c) {
      const matchesFilter = activeFilter === "all" || c.category === activeFilter;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });

    grid.innerHTML = filtered.map(cardHTML).join("");

    if (emptyState) {
      emptyState.style.display = filtered.length ? "none" : "block";
    }

    // re-observe reveal animation for freshly injected cards
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      grid.querySelectorAll(".reveal").forEach(function (el) { obs.observe(el); });
    } else {
      grid.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in-view"); });
    }
  }

  function openModal(id) {
    const course = COURSES.find(function (c) { return c.id === id; });
    if (!course || !modal) return;

    modal.querySelector("[data-modal-tag]").textContent = "Course " + course.tag;
    modal.querySelector("[data-modal-title]").textContent = course.title;
    modal.querySelector("[data-modal-desc]").textContent = course.description;
    modal.querySelector("[data-modal-instructor]").textContent = course.instructor;
    modal.querySelector("[data-modal-duration]").textContent = course.duration;
    modal.querySelector("[data-modal-lessons]").textContent = course.lessons + " lessons";
    modal.querySelector("[data-modal-level]").textContent = course.level;
    modal.querySelector("[data-modal-rating]").textContent = starString(course.rating) + " " + course.rating.toFixed(1);

    modal.classList.add("open");
  }

  grid.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-view-course]");
    if (btn) openModal(btn.getAttribute("data-view-course"));
  });

  if (modal) {
    const closeBtn = modal.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.addEventListener("click", function () { modal.classList.remove("open"); });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.classList.remove("open"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") modal.classList.remove("open"); });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      activeQuery = searchInput.value;
      render();
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-course-filter");
      render();
    });
  });

  render();
})();

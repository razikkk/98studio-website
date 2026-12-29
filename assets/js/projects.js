/* =========================================================
   98 Studio — Projects
   ---------------------------------------------------------
   This is the ONLY file you edit to add your work.
   Both the home page (first few projects) and work.html
   (all projects) read from this list.

   For each project:
   - Put its pictures in  assets/projects/<slug>/
   - cover:  the main picture (4:3 looks best, e.g. 1600x1200)
   - images: extra pictures shown when someone opens the project
   - featured: true  → shown on the home page (first 3 are used)

   Projects marked  soon: true  are placeholders and show a
   "Coming soon" card. Delete them once real projects are added.
   ========================================================= */
window.PROJECTS = [
  {
    slug: "project-one",
    title: "Your first project",
    category: "Custom software",
    summary: "One line about what you built and the problem it solved for the business.",
    description: "A short paragraph about the client's problem, what you built, and how it helps them today.",
    tags: ["Web app", "Dashboard"],
    cover: "",            // e.g. "assets/projects/project-one/cover.jpg"
    images: [],           // e.g. ["assets/projects/project-one/1.jpg"]
    link: "",             // optional live link
    featured: true,
    soon: true
  },
  {
    slug: "project-two",
    title: "Your second project",
    category: "ERP",
    summary: "One line about what you built and the problem it solved for the business.",
    description: "A short paragraph about the client's problem, what you built, and how it helps them today.",
    tags: ["Stock", "Invoices"],
    cover: "", images: [], link: "",
    featured: true,
    soon: true
  },
  {
    slug: "project-three",
    title: "Your third project",
    category: "Mobile app",
    summary: "One line about what you built and the problem it solved for the business.",
    description: "A short paragraph about the client's problem, what you built, and how it helps them today.",
    tags: ["Android", "iOS"],
    cover: "", images: [], link: "",
    featured: true,
    soon: true
  },
  {
    slug: "project-four",
    title: "Your fourth project",
    category: "Automation",
    summary: "One line about what you built and the problem it solved for the business.",
    description: "A short paragraph about the client's problem, what you built, and how it helps them today.",
    tags: ["WhatsApp", "Reminders"],
    cover: "", images: [], link: "",
    featured: false,
    soon: true
  }
];

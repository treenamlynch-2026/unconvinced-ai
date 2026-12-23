// Public page descriptions: kept factual and shared by browser navigation and the build.
export const BASE = "https://unconvinced.ai";
const logo = "/images/unconvinced-logo-tagline.png";
export const SEO = {
  "/": ["Unconvinced.ai | Treena Lynch, AI Integration & Apps", "Treena Lynch builds and tests AI-powered software, free apps and creative tools. Explore her portfolio, play browser games, color online or try the Glam Studio.", logo, "WebSite"],
  "/about": ["Treena Lynch | Full-Stack Developer & AI Integration", "Meet Treena Lynch, independent full-stack systems developer with experience in back-end systems, payment processing, automation and AI integration.", logo, "AboutPage"],
  "/contact": ["Contact Treena Lynch | AI Integration & Software Development", "Contact Treena Lynch at Unconvinced.ai for freelance AI integration, automation, software development, testing and production support.", logo, "ContactPage"],
  "/cases": ["Case Studies | Unconvinced.ai", "Software development case studies by Treena Lynch. New write-ups will appear here when published.", logo, "CollectionPage"],
  "/lab": ["Unconvinced Lab | AI Testing & Investigations", "Investigations and experiments in AI testing by Treena Lynch. New write-ups will appear here when published.", logo, "CollectionPage"],
  "/apps": ["Free iPhone & iPad Apps by Treena Lynch | Unconvinced.ai", "Explore free iOS apps: Snapshot Puzzle, Calm Coloring Book for Adults, Congress Trade Detective and The Cut Card blackjack trainer.", logo, "CollectionPage"],
  "/apps/snapshot-puzzle": ["Snapshot Puzzle: Photo Jigsaw for iPhone & iPad | Free App", "Make jigsaw puzzles from your own photos, with 25 to 1,024 pieces. Free on iPhone and iPad, with no ads, account or internet required.", "/images/apps/snapshot-puzzle-1.webp"],
  "/apps/calm-coloring-book": ["Calm Coloring Book for Adults | Free iPhone App", "Color on iPhone with tap-to-fill, a freehand brush and a palette picker. A free coloring app with no timers, scores, streaks or account required.", "/images/apps/calm-coloring-book-1.webp"],
  "/apps/congress-trade-detective": ["Congress Trade Detective | Free iPhone STOCK Act App", "Explore publicly disclosed stock trades by members of Congress alongside relevant news in this free iPhone app by Treena Lynch.", "/images/apps/congress-trade-detective-1.webp"],
  "/apps/congress-trade-detective/privacy": ["Congress Trade Detective Privacy Policy | Unconvinced.ai", "Privacy policy for the Congress Trade Detective iPhone app, including its data collection and privacy practices.", logo, "WebPage"],
  "/apps/the-cut-card": ["The Cut Card | Free Blackjack Trainer for iPhone", "Practice blackjack with full multi-deck shoes, cut-card reshuffles, live basic-strategy guidance and a shoe tracker in this free iPhone app.", "/images/apps/the-cut-card-1.webp"],
  "/coloring": ["Free Online Coloring Pages | Lemonmade Coloring Corner", "Color free sample pages in your browser with pencils, gradients and airbrushes. Save your artwork or shop downloadable printable PDF coloring books.", "/coloring/biscuit.png", "WebApplication"],
  "/studio": ["Free Virtual Nail Art & Makeup Studio | Lemonmade Looks", "Design nail art and makeup with Lemon and Biscuit in your browser. Save your looks, explore face charts and shop downloadable Glow-Up coloring packs.", "/studio/biscuit-transparent.webp", "WebApplication"],
  "/games/blackjack-butterfly-effect": ["Blackjack Butterfly Effect | Free Blackjack Strategy Game", "Play blackjack against two robot strategies using copies of the same shuffled deck. Compare their results in a free browser simulation with no real money or prizes.", "/media/bbe-side-by-side.webp", "WebApplication"]
};
export const canonical = (route) => BASE + (route === "/" ? "/" : route + "/");

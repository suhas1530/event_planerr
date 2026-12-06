
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, EffectFade, Parallax } from "swiper/modules";
import { motion } from "framer-motion";
import AOS from "aos";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import "aos/dist/aos.css";

type NavItem = { label: string; href: string; route?: boolean };
type GalleryCategory = "all" | "weddings" | "reception" | "mehendi" | "corporate";

type HeroSlide = {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  badge?: string;
  image?: string;
  isPortrait?: boolean;
};

type GalleryItem = {
  id: number;
  title: string;
  category: Exclude<GalleryCategory, "all"> | "haldi" | "temple" | "baraat";
  image: string;
};

type Testimonial = {
  name: string;
  role: string;
  text: string;
};

function useScrollSpy(ids: string[], offset = 120) {
  const [active, setActive] = useState(ids[0] ?? "");

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!elements.length) return;

    const onScroll = () => {
      const y = window.scrollY + offset;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.offsetTop <= y) current = el.id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids, offset]);

  return active;
}

function useCountUp(target: number, durationMs = 1600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame: number;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

const heroSlides: HeroSlide[] = [
  {
    id: 0,
    title: "Cinematic Haldi Ceremony",
    subtitle: "Tradition • Joy • Marigold Blossoms",
    description:
      "Witness the vibrant colors and joyful emotions of a traditional Haldi ceremony, orchestrated with luxury and cultural authenticity.",
    image:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 1,
    title: "The Grand Royal Entry",
    subtitle: "Majesty • Celebration • Aura",
    description:
      "Witness the grand royal entry of the couple, designed with elegance and premium production standards.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=80",
  },
  {
    id: 2,
    title: "Luxurious Wedding Decor",
    subtitle: "Elegance • Artistry • Floral Design",
    description:
      "Experience our signature wedding decor stories, featuring marigold mandaps and chandelier receptions.",
    image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Grand Indian Wedding Stage",
    subtitle: "Mandap • Reception • Sangeet",
    description:
      "Temple-inspired mandaps, chandelier stages and floral aisles designed for unforgettable Indian weddings.",
    image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Sacred South Indian Mandap",
    subtitle: "Kalyanam • Muhurtham • Traditions",
    description:
      "Kanjeevaram sarees, silk dhotis and brass lamps framed within an elegant South Indian mandap.",
    image: "https://images.unsplash.com/photo-1595191028517-0e24ec1469e5?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 5,
    title: "Corporate Celebrations in Style",
    subtitle: "Awards • Launches • Offsites",
    description:
      "Modern lighting, stage design and guest experiences tailored for Indian brands and corporate events.",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: 6,
    title: "Joyful Birthday & Private Parties",
    subtitle: "Milestones • Kids • Family",
    description:
      "Theme-based decor, photo corners and immersive experiences for birthdays and private gatherings.",
    image: "https://images.unsplash.com/photo-1530103043960-ef38714abb15?q=80&w=2069&auto=format&fit=crop",
  },
  {
    id: 7,
    title: "Timeless Traditional Ambience",
    subtitle: "Lighting • Diyas • Florals",
    description:
      "Warm golden lighting, diyas and floral rangolis that turn any space into a traditional Indian celebration.",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop",
  },
];

const galleryItems: GalleryItem[] = [
  {
    id: 1,
    title: "Haldi Ceremony Marigold Shower",
    category: "haldi",
    image:
      "https://dstudios.in/wp-content/uploads/2024/11/haldi-photoshoot-scaled.webp",
  },
  {
    id: 2,
    title: "Temple Wedding Mandap",
    category: "temple",
    image:
      "https://image.wedmegood.com/resized-nw/600X/wp-content/uploads/2021/01/bb2405e5a0a6eb67c5c9f79a5d2b4f55.jpg",
  },
  {
    id: 3,
    title: "Floral Reception Stage",
    category: "reception",
    image:
      "https://www.vasavidecorations.com/uploads/blog-images/img_687a13c4e935a2.84165416.jpg",
  },
  {
    id: 4,
    title: "Mehendi Lounge Decor",
    category: "mehendi",
    image:
      "https://i.ytimg.com/vi/zJyTkAWx1Hs/maxresdefault.jpg",
  },
  {
    id: 5,
    title: "South Indian Wedding Rituals",
    category: "weddings",
    image:
      "https://image9.photobiz.com/8584/13_20220310143550_10094893_xlarge.jpg",
  },
  {
    id: 6,
    title: "North Indian Baraat Night",
    category: "baraat",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=80",
  },
  {
    id: 7,
    title: "Corporate Gala Evening",
    category: "corporate",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1800&q=80",
  },
  {
    id: 8,
    title: "Royal Couple Portrait",
    category: "weddings",
    image:
      "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1800&q=80",
  },
];

const testimonials: Testimonial[] = [
  {
    name: "Ramesh & Lakshmi",
    role: "Traditional South Indian Wedding",
    text: "The mandap looked like a divine temple. Every muhurtham, every ritual was perfectly timed and our parents felt completely at ease.",
  },
  {
    name: "Arjun & Kavya",
    role: "Reception & Sangeet",
    text: "From the chandelier stage to the live music and lighting design, the reception felt like a royal film set—yet warm and personal.",
  },
  {
    name: "Priya Sharma",
    role: "Housewarming & Naming Ceremony",
    text: "They handled decor, priests, logistics and hospitality with such grace. Our home looked elegant, grounded in tradition, and photo-perfect.",
  },
];

const galleryFilters: { id: GalleryCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "weddings", label: "Weddings" },
  { id: "reception", label: "Reception" },
  { id: "mehendi", label: "Mehendi" },
  { id: "corporate", label: "Corporate" },
];

const celebrationTypes = [
  "Weddings",
  "Engagements",
  "Baby Showers",
  "Birthday Parties",
  "Anniversary Celebrations",
  "Housewarming",
  "Naming Ceremonies",
  "Corporate Events",
  "Traditional Functions",
  "Other Celebrations",
];

const vendorCategories = [
  "Wedding Venues",
  "Convention Centres",
  "Marriage Halls",
  "Resorts",
  "Catering",
  "Photography",
  "Videography",
  "Decorations",
  "Makeup Artists",
  "Mehendi Artists",
  "Entertainment",
  "Wedding Planners",
];

const budgetCategories = [
  { name: "Venue and Mantapa", share: 0.4 },
  { name: "Catering", share: 0.2 },
  { name: "Decoration and Flowers", share: 0.1 },
  { name: "Photography and Videography", share: 0.08 },
  { name: "Makeup and Styling", share: 0.05 },
  { name: "Jewellery and Accessories", share: 0.04 },
  { name: "Clothing", share: 0.03 },
  { name: "Invitations and Gifts", share: 0.03 },
  { name: "Entertainment", share: 0.02 },
  { name: "Transportation", share: 0.02 },
  { name: "Rituals and Other Expenses", share: 0.01 },
  { name: "Emergency / Contingency Fund", share: 0.02 },
];

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function navigateTo(href: string) {
  if (href.startsWith("/")) {
    window.location.assign(href);
    return;
  }
  scrollToId(href);
}

export function App() {
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [enquiryFeedback, setEnquiryFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const navItems: NavItem[] = useMemo(
    () => [
      { label: "Home", href: "hero" },
      { label: "Celebrations", href: "celebrations" },
      { label: "Find Vendors", href: "/vendors", route: true },
      { label: "Budget Planner", href: "/budget-planner", route: true },
      { label: "AI Assistant", href: "/ai-assistant", route: true },
      { label: "My Events", href: "my-events" },
      { label: "About Us", href: "about" },
      { label: "Contact Us", href: "contact" },
    ],
    []
  );

  const activeSection = useScrollSpy(navItems.filter((item) => !item.route).map((item) => item.href));

  const [isNavSolid, setIsNavSolid] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeFilter, setActiveFilter] = useState<GalleryCategory>("all");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedVendorCategory, setSelectedVendorCategory] = useState("All services");
  const [vendorSearch, setVendorSearch] = useState("");
  const [budgetTotal, setBudgetTotal] = useState(1500000);
  const [budgetEdits, setBudgetEdits] = useState<Record<string, number>>({});
  const [assistantPrompt, setAssistantPrompt] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const eventsCount = useCountUp(500);
  const yearsCount = useCountUp(10);
  const satisfactionCount = useCountUp(100);

  async function handleEnquirySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSubmittingEnquiry(true);
    setEnquiryFeedback(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          email: data.get("email"),
          eventType: data.get("eventType"),
          date: data.get("date"),
          message: data.get("message"),
        }),
      });

      if (!response.ok) {
        const result: unknown = await response.json();
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "We could not submit your enquiry. Please try again.";
        throw new Error(message);
      }

      form.reset();
      setEnquiryFeedback({
        type: "success",
        message: "Thank you! Your enquiry has been sent. Our team will be in touch.",
      });
    } catch (error) {
      setEnquiryFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to submit your enquiry.",
      });
    } finally {
      setIsSubmittingEnquiry(false);
    }
  }

  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: "ease-out-quart",
      once: true,
      offset: 80,
    });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsNavSolid(y > 40);
      setShowBackToTop(y > 320);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const audio = new Audio(
      "https://cdn.pixabay.com/download/audio/2021/08/04/audio_b51d2adfd9.mp3?filename=indian-instrumental-royal-8181.mp3"
    );
    audio.loop = true;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isMusicOn) {
      audio
        .play()
        .catch(() => {
          setIsMusicOn(false);
        });
    } else {
      audio.pause();
    }
  }, [isMusicOn]);

  const filteredGallery = useMemo(() => {
    if (activeFilter === "all") return galleryItems;
    return galleryItems.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const visibleVendorCategories = vendorCategories.filter((category) => {
    const matchesSearch = category.toLowerCase().includes(vendorSearch.toLowerCase());
    const matchesCategory =
      selectedVendorCategory === "All services" || category === selectedVendorCategory;
    return matchesSearch && matchesCategory;
  });

  const budgetAllocations = budgetCategories.map((category) => ({
    ...category,
    amount:
      budgetEdits[category.name] ??
      Math.round(Math.max(0, budgetTotal) * category.share),
  }));
  const allocatedBudget = budgetAllocations.reduce((sum, item) => sum + item.amount, 0);
  const remainingBudget = budgetTotal - allocatedBudget;

  return (
    <div className="relative min-h-screen bg-[color:var(--cream)] text-zinc-900">
      {!isLoaded && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1A1A1A] text-[color:var(--cream)] preloader-fade">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="inline-flex h-16 w-16 overflow-hidden rounded-full border border-[color:var(--gold)]/70 shadow-2xl shadow-black/40"
            >
              <img src="/sambrama-logo.jpeg" alt="" className="h-full w-full object-cover" />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 text-xs uppercase tracking-[0.3em] text-[color:var(--gold)]"
            >
              SAMBRAMA
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-2 text-lg font-display font-semibold"
            >
              Crafting Divine Celebrations
            </motion.h1>
          </div>
        </div>
      )}

      <header
        className={[
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          isNavSolid
            ? "border-b border-white/10 bg-[#1A1A1A]/95 text-[color:var(--cream)] backdrop-blur-md shadow-lg shadow-black/40"
            : "border-b border-transparent bg-gradient-to-b from-black/40 via-black/10 to-transparent text-white backdrop-blur-sm",
        ].join(" ")}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => scrollToId("hero")}
            className="group flex items-center gap-3"
            aria-label="SAMBRAMA home"
          >
            <img
              src="/sambrama-logo.jpeg"
              alt=""
              className="h-11 w-11 rounded-full border border-[color:var(--gold)]/70 object-cover shadow-md shadow-black/40"
            />
            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[color:var(--gold)]">
                Luxury Events
              </p>
              <p className="font-display text-sm font-semibold">
                SAMBRAMA <span className="opacity-80">Events</span>
              </p>
            </div>
          </button>

          <nav className="hidden max-w-[62vw] items-center gap-0.5 overflow-x-auto xl:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateTo(item.href)}
                  className={[
                    "relative whitespace-nowrap rounded-full px-2.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors 2xl:px-3 2xl:text-[11px]",
                    isActive
                      ? "bg-[color:var(--gold)] text-[#1A1A1A]"
                      : "text-white/90 hover:bg-white/10",
                  ].join(" ")}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-1 h-px rounded-full bg-gradient-to-r from-transparent via-[#fef3c7] to-transparent" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-lg text-[color:var(--gold)] transition hover:bg-white/15 xl:hidden"
              aria-label={isMobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMobileMenuOpen ? "×" : "☰"}
            </button>
            <button
              type="button"
              onClick={() => setIsMusicOn((v) => !v)}
              className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-[color:var(--gold)] shadow-sm shadow-black/30 transition hover:bg-white/10 2xl:inline-flex"
            >
              {isMusicOn ? "Pause Music" : "Play Music"}
            </button>
            <button
              type="button"
              onClick={() => scrollToId("contact")}
              className="gold-shimmer hidden rounded-full bg-gradient-to-r from-[color:var(--gold)] via-[#e3c37a] to-[color:var(--gold)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1A1A1A] shadow-md shadow-black/30 hover:brightness-105 xl:inline-flex"
            >
              Plan Your Event
            </button>
            <a
              href="/booking"
              className="gold-shimmer hidden rounded-full bg-gradient-to-r from-[color:var(--gold)] via-[#e3c37a] to-[color:var(--gold)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1A1A1A] shadow-md shadow-black/30 hover:brightness-105 2xl:inline-flex"
            >
              Book Now
            </a>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute inset-x-0 top-full border-t border-white/10 bg-[#1A1A1A]/95 px-5 py-4 text-[color:var(--cream)] shadow-xl shadow-black/30 backdrop-blur-xl xl:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigateTo(item.href);
                  }}
                  className={`rounded-xl px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] transition ${
                    activeSection === item.href
                      ? "bg-[color:var(--gold)]/15 text-[color:var(--gold)]"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  scrollToId("contact");
                }}
                className="mt-2 rounded-xl bg-[color:var(--gold)] px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-[#1A1A1A]"
              >
                Plan your event
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="golden-scrollbar">
        <section
          id="hero"
          className="relative h-[60vh] min-h-[360px] bg-[#050506] pt-16 text-white sm:h-[70vh] lg:h-screen"
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black via-[#1A1A1A] to-[#1A1A1A]" />
          <div className="floating-particles -z-10">
            {Array.from({ length: 20 }).map((_, i) => (
              <span
                key={i}
                style={{
                  left: `${Math.random() * 100}%`,
                  bottom: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 10}s`,
                  animationDuration: `${10 + Math.random() * 10}s`,
                }}
              />
            ))}
          </div>

          <Swiper
            modules={[Autoplay, Navigation, Pagination, EffectFade, Parallax]}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            loop
            effect="fade"
            navigation
            pagination={{ clickable: true }}
            speed={900}
            parallax
            className="h-full w-full"
          >
            {heroSlides.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="hero-slide-media relative h-full w-full overflow-hidden">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="h-full w-full object-cover"
                    loading={slide.id === 0 ? "eager" : "lazy"}
                    decoding="async"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />

                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <div className="pointer-events-none absolute inset-0 z-10 flex items-center">
            <div className="mx-auto w-full max-w-7xl px-8 text-center sm:px-12 lg:px-16 lg:text-left">
              <div className="pointer-events-none max-w-2xl rounded-2xl bg-black/40 p-5 backdrop-blur-[2px] sm:p-8">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[color:var(--gold)] ring-1 ring-white/20">
                  Your celebration, beautifully connected
                </p>
                <h1 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                  Make every moment{" "}
                  <span className="text-[color:var(--gold)]">SAMBRAMA.</span>
                </h1>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base lg:mx-0">
                  We bring you trusted event professionals and services to make
                  weddings, family occasions and celebrations easier to plan.
                </p>
                <div className="pointer-events-auto mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                  <button
                    type="button"
                    onClick={() => scrollToId("contact")}
                    className="gold-shimmer inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[color:var(--gold)] via-[#e3c37a] to-[color:var(--gold)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#1A1A1A] shadow-lg shadow-black/40 transition hover:brightness-105"
                  >
                    Plan your event
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId("services")}
                    className="inline-flex items-center justify-center rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    Explore services
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-32 bg-gradient-to-t from-[color:var(--cream)] to-transparent" />
        </section>

        <section
          id="about"
          className="relative overflow-hidden bg-[color:var(--cream)] py-16 sm:py-20"
        >
          <div className="pointer-events-none absolute inset-0 opacity-25 mix-blend-soft-light">
            <div
              className="absolute -left-10 top-0 h-64 w-64 rounded-full bg-gradient-to-br from-[color:var(--gold)]/40 to-transparent blur-3xl"
              aria-hidden
            />
            <div
              className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-gradient-to-tl from-[color:var(--maroon)]/30 to-transparent blur-3xl"
              aria-hidden
            />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:px-8">
            <div data-aos="fade-up">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                About SAMBRAMA
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                A Luxury Indian Event Studio With a Soul
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                We specialise in bespoke Indian weddings, temple rituals, housewarming
                ceremonies, corporate celebrations and milestone events. Our team blends
                traditional customs with contemporary design, ensuring every moment feels
                culturally rooted yet visually modern.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                From mandap concepts, immersive lighting and floral artistry to logistics,
                artist management and hospitality—every detail is thoughtfully stitched
                together so you can be fully present with your loved ones.
              </p>

              <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-3">
                <div className="rounded-2xl border border-[color:var(--gold)]/40 bg-white/70 p-4 shadow-sm">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--maroon)]">
                    Events Curated
                  </dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-zinc-900">
                    {eventsCount}+
                  </dd>
                  <p className="mt-1 text-[11px] text-zinc-600">
                    Weddings, receptions, mehendi, haldi, corporate & more.
                  </p>
                </div>
                <div className="rounded-2xl border border-black/5 bg-white/80 p-4 shadow-sm">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--maroon)]">
                    Experience
                  </dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-zinc-900">
                    {yearsCount}+ yrs
                  </dd>
                  <p className="mt-1 text-[11px] text-zinc-600">
                    Seasoned planners, designers & on-ground specialists.
                  </p>
                </div>
                <div className="rounded-2xl border border-black/5 bg-white/80 p-4 shadow-sm">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--maroon)]">
                    Satisfaction
                  </dt>
                  <dd className="mt-2 font-display text-2xl font-semibold text-zinc-900">
                    {satisfactionCount}%
                  </dd>
                  <p className="mt-1 text-[11px] text-zinc-600">
                    Families who happily recommend us to their circles.
                  </p>
                </div>
              </dl>
            </div>

            <div data-aos="zoom-in-left" className="lg:justify-self-end">
              <div className="relative h-80 max-w-md overflow-hidden rounded-3xl border border-black/5 bg-[#1A1A1A] shadow-2xl shadow-black/20">
                <img
                  src="https://images.unsplash.com/photo-1524492449090-497c5d2edc1b?auto=format&fit=crop&w=1900&q=80"
                  alt="Luxury Indian wedding decor setup"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-[#1A1A1A]/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)]">
                    Signature Decor Stories
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold text-white">
                    Marigold mandaps, temple bells & chandelier receptions.
                  </p>
                  <p className="mt-2 text-[11px] text-white/80">
                    Designed end-to-end with moodboards, 3D layouts and vendor curation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="services"
          className="bg-gradient-to-b from-white via-[color:var(--cream)] to-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl" data-aos="fade-up">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                Services
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                Curated Experiences for Every Celebration
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Whether it&apos;s an intimate temple wedding or a 1000+ guest reception, we
                design, plan and manage every detail with a calm, disciplined approach.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Wedding Planning",
                  desc: "Concept, decor, rituals, logistics, hospitality & vendor management for multi-day weddings.",
                  tag: "Mandap • Baraat • Reception",
                  image:
                    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjKItxX0tCZ-S7tL0ApBJfphuNVhPgUTHA0g&s",
                },
                {
                  title: "Corporate Events",
                  desc: "Off-sites, awards nights, launches and annual days with brand-forward, premium production design.",
                  tag: "Gala • Launch • Awards",
                  image:
                    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT-SLQcGOZZYvzBGeI3XLGk0eX8W2D2zoO98Q&s",
                },
                {
                  title: "Birthday Parties",
                  desc: "Milestone birthdays and kids' parties styled with playful yet elegant Indian-themed decor.",
                  tag: "Themes • Cakes • Décor",
                  image:
                    "https://image.cdn.shpy.in/337348/SKU-1472_0-1715368310868.jpg?format=webp",
                },
                {
                  title: "Traditional Functions",
                  desc: "Housewarmings, naming ceremonies and temple rituals planned with cultural sensitivity and style.",
                  tag: "Pooja • Rituals • Décor",
                  image:
                    "https://www.shutterstock.com/image-photo/delhi-india-dec-31-2024-260nw-2637622727.jpg",
                },
              ].map((service) => (
                <article
                  key={service.title}
                  data-aos="fade-up"
                  className="group relative overflow-hidden rounded-3xl border border-black/5 bg-black/5 shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:border-[color:var(--gold)]/60 hover:shadow-xl hover:shadow-[color:var(--maroon)]/20"
                >
                  <div
                    className="relative h-48 overflow-hidden"
                    style={{
                      backgroundImage: `url(${service.image})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent transition duration-500 group-hover:from-black/85 group-hover:via-black/40" />
                    <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100 group-hover:ring-2 group-hover:ring-[color:var(--gold)]/80 group-hover:ring-offset-2 group-hover:ring-offset-[color:var(--cream)]" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                      <span className="rounded-full bg-white/10 px-3 py-1 font-semibold uppercase tracking-[0.18em]">
                        Premium
                      </span>
                      <span className="rounded-full bg-[color:var(--gold)]/90 px-3 py-1 font-semibold text-[#1A1A1A]">
                        {service.tag}
                      </span>
                    </div>
                  </div>
                  <div className="relative flex flex-col justify-between gap-4 bg-white/90 p-5 backdrop-blur-sm">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-zinc-900">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                        {service.desc}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => scrollToId("contact")}
                        className="relative inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/60 bg-[color:var(--cream)] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--maroon)] transition hover:bg-[color:var(--gold)]/10"
                      >
                        View Details
                        <span className="transition-transform group-hover:translate-x-0.5">
                          →
                        </span>
                      </button>
                      <p className="text-[11px] text-zinc-500">
                        Full planning & on-day coordination
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="celebrations" className="bg-[color:var(--cream)] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                Find your occasion
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                Celebrations, thoughtfully planned
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Choose an occasion to explore planning services. Tell us what you have in mind
                and our team can help you shape the details.
              </p>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {celebrationTypes.map((celebration, index) => (
                <button
                  key={celebration}
                  type="button"
                  onClick={() => scrollToId("contact")}
                  className="group flex min-h-28 flex-col justify-between rounded-2xl border border-black/5 bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-[color:var(--gold)]/70 hover:shadow-lg"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color:var(--cream)] text-sm font-semibold text-[color:var(--maroon)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-4 text-sm font-semibold text-zinc-800 group-hover:text-[color:var(--maroon)]">
                    {celebration}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="find-vendors" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                  Vendor directory
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  Find services for your celebration
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                  Browse service categories and enquire about the providers you need.
                </p>
              </div>
              <button
                type="button"
                onClick={() => scrollToId("contact")}
                className="rounded-xl bg-[color:var(--maroon)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#5e172d]"
              >
                Ask about a vendor
              </button>
            </div>

            <div className="mt-7 grid gap-3 rounded-2xl border border-black/5 bg-[color:var(--cream)]/60 p-4 sm:grid-cols-2">
              <label className="text-xs font-medium text-zinc-700">
                Search services
                <input
                  type="search"
                  value={vendorSearch}
                  onChange={(event) => setVendorSearch(event.target.value)}
                  placeholder="Try catering or photography"
                  className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-[color:var(--gold)]"
                />
              </label>
              <label className="text-xs font-medium text-zinc-700">
                Service category
                <select
                  value={selectedVendorCategory}
                  onChange={(event) => setSelectedVendorCategory(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-[color:var(--gold)]"
                >
                  <option>All services</option>
                  {vendorCategories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {visibleVendorCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedVendorCategory(category);
                    scrollToId("contact");
                  }}
                  className="flex items-center justify-between rounded-xl border border-black/5 bg-white px-4 py-4 text-left text-sm font-medium text-zinc-800 transition hover:border-[color:var(--gold)]/70 hover:text-[color:var(--maroon)]"
                >
                  {category}
                  <span aria-hidden="true">→</span>
                </button>
              ))}
              {visibleVendorCategories.length === 0 && (
                <p className="sm:col-span-2 lg:col-span-4 rounded-xl border border-dashed border-black/10 px-4 py-8 text-center text-sm text-zinc-500">
                  No service categories match that search.
                </p>
              )}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-zinc-500">
              Vendor profiles, availability, ratings and live location filters are not connected
              yet. These category links are a frontend preview; contact us to enquire.
            </p>
          </div>
        </section>

        <section id="budget-planner" className="bg-[color:var(--cream)] py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                Budget planner preview
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                Shape a celebration budget
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Adjust a sample budget and category estimates. This preview is not saved and
                does not include actual vendor quotes or expenses.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div className="rounded-3xl bg-[#1A1A1A] p-6 text-[color:var(--cream)] shadow-xl shadow-black/10 sm:p-8">
                <label htmlFor="budget-total" className="text-xs font-medium text-white/70">
                  Estimated total budget
                </label>
                <div className="mt-3 flex items-center rounded-xl border border-white/15 bg-white/5 px-4">
                  <span className="text-[color:var(--gold)]">₹</span>
                  <input
                    id="budget-total"
                    type="number"
                    min="0"
                    step="10000"
                    value={budgetTotal}
                    onChange={(event) => {
                      setBudgetTotal(Math.max(0, Number(event.target.value) || 0));
                      setBudgetEdits({});
                    }}
                    className="w-full bg-transparent px-3 py-3 text-lg font-semibold text-white outline-none"
                  />
                </div>
                <p className="mt-5 text-[10px] uppercase tracking-[0.18em] text-white/50">
                  Remaining after planned allocations
                </p>
                <p
                  className={`mt-2 font-display text-3xl font-semibold ${
                    remainingBudget < 0 ? "text-red-300" : "text-[color:var(--gold)]"
                  }`}
                >
                  {remainingBudget < 0 ? "−" : ""}
                  ₹{Math.abs(remainingBudget).toLocaleString("en-IN")}
                </p>
                <p className="mt-2 text-xs text-white/60">
                  {remainingBudget < 0 ? "Over the estimate" : "Available to allocate"}
                </p>
                <button
                  type="button"
                  onClick={() => setBudgetEdits({})}
                  className="mt-6 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10"
                >
                  Reset suggested allocations
                </button>
              </div>

              <div className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-black/5 pb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900">Category allocations</h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Allocated: ₹{allocatedBudget.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="rounded-full bg-[color:var(--cream)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[color:var(--maroon)]">
                    Editable preview
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {budgetAllocations.map((item) => (
                    <label key={item.name} className="text-[11px] font-medium text-zinc-600">
                      {item.name}
                      <div className="mt-1 flex items-center rounded-lg border border-black/10 px-3">
                        <span className="text-zinc-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          aria-label={`${item.name} allocation`}
                          value={item.amount}
                          onChange={(event) => {
                            const amount = Math.max(0, Number(event.target.value) || 0);
                            setBudgetEdits((current) => ({ ...current, [item.name]: amount }));
                          }}
                          className="w-full bg-transparent px-2 py-2 text-xs text-zinc-900 outline-none"
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ai-assistant" className="bg-[#1A1A1A] py-16 text-[color:var(--cream)] sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:px-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--gold)]">
                Planning assistant preview
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                A little inspiration for your next step
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                Explore planning prompts to get started. An AI service is not connected, so this
                preview will not generate recommendations or answers.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Plan my wedding", "Create a budget", "Find a venue", "Build a checklist"].map(
                  (prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setAssistantPrompt(prompt)}
                      className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/80 transition hover:border-[color:var(--gold)]/60 hover:text-[color:var(--gold)]"
                    >
                      {prompt}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-7">
              <label htmlFor="assistant-prompt" className="text-xs font-medium text-white/70">
                Your planning prompt
              </label>
              <textarea
                id="assistant-prompt"
                rows={4}
                value={assistantPrompt}
                onChange={(event) => setAssistantPrompt(event.target.value)}
                placeholder="For example: I’m planning a celebration in Bengaluru…"
                className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-[color:var(--gold)]/60"
              />
              <p className="mt-3 text-[11px] text-white/50">
                Preview only — prompts are not sent or stored.
              </p>
            </div>
          </div>
        </section>

        <section id="my-events" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
              My events
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
              Your celebration workspace
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              Event workspaces, task lists and saved plans are not connected yet. Start an
              enquiry and our team can help you plan your next celebration.
            </p>
            <button
              type="button"
              onClick={() => scrollToId("contact")}
              className="mt-7 rounded-xl bg-[color:var(--maroon)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#5e172d]"
            >
              Start planning
            </button>
          </div>
        </section>

        <section
          id="gallery"
          className="bg-[color:var(--dark)]/95 py-16 text-[color:var(--cream)] sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div data-aos="fade-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--gold)]">
                  Gallery
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  A Glimpse Into Our Celebrations
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[color:var(--cream)]/80 sm:text-base">
                  From haldi marigold showers to chandelier receptions, explore our visual
                  stories across weddings, mehendi, receptions and corporate nights.
                </p>
              </div>
              <div className="flex flex-wrap gap-2" data-aos="fade-left">
                {galleryFilters.map((filter) => {
                  const isActive = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setActiveFilter(filter.id)}
                      className={[
                        "rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition",
                        isActive
                          ? "bg-[color:var(--gold)] text-[#1A1A1A]"
                          : "border border-white/15 bg-white/5 text-[color:var(--cream)]/80 hover:bg-white/10",
                      ].join(" ")}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3"
              data-aos="fade-up"
            >
              {filteredGallery.map((item) => (
                <figure
                  key={item.id}
                  className="group relative mb-4 break-inside-avoid overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-lg shadow-black/40"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full transform object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                      event.currentTarget.parentElement?.classList.add("gallery-image-fallback");
                    }}
                    onClick={() => setLightboxItem(item)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90 transition group-hover:from-black/80" />
                  <figcaption className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-display text-sm font-semibold">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--gold)]">
                      {item.category}
                    </p>
                  </figcaption>
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="absolute inset-0 hidden items-center justify-center bg-black/30 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--cream)] backdrop-blur-sm transition group-hover:flex"
                  >
                    View in Lightbox
                  </button>
                </figure>
              ))}
            </div>

            {lightboxItem && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                onClick={() => setLightboxItem(null)}
              >
                <div
                  className="relative max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-[#050505]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={lightboxItem.image}
                    alt={lightboxItem.title}
                    className="max-h-[65vh] w-full object-contain"
                  />
                  <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-black/70 px-4 py-3 text-[color:var(--cream)]">
                    <div>
                      <p className="font-display text-sm font-semibold">
                        {lightboxItem.title}
                      </p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--gold)]">
                        {lightboxItem.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLightboxItem(null)}
                      className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--cream)] hover:bg-white/20"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section
          id="testimonials"
          className="relative overflow-hidden bg-[color:var(--cream)] py-16 sm:py-20"
        >
          <div className="pointer-events-none absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524492514791-505e3d6c96be?auto=format&fit=crop&w=2000&q=60')] bg-cover bg-center opacity-[0.14]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[color:var(--cream)]/90 via-[color:var(--cream)] to-white" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl" data-aos="fade-up">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                Testimonials
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                Loved by Families Across India
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Hear from couples and families who trusted us with their most sacred
                milestones—from muhurtham mornings to late-night reception dance floors.
              </p>
            </div>

            <div className="mt-10 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-10">
              <div data-aos="fade-right">
                <Swiper
                  modules={[Autoplay, Pagination]}
                  autoplay={{ delay: 6000, disableOnInteraction: false }}
                  loop
                  pagination={{ clickable: true }}
                  speed={700}
                  className="rounded-3xl bg-white/90 p-6 shadow-xl shadow-black/10 backdrop-blur"
                >
                  {testimonials.map((t) => (
                    <SwiperSlide key={t.name}>
                      <figure>
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-display text-lg font-semibold text-zinc-900">
                              {t.name}
                            </p>
                            <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--maroon)]">
                              {t.role}
                            </p>
                          </div>
                          <div className="flex items-center gap-0.5 text-[color:var(--gold)]">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i} className="text-sm">
                                ★
                              </span>
                            ))}
                          </div>
                        </div>
                        <blockquote className="mt-5 text-sm leading-relaxed text-zinc-700 sm:text-base">
                          "{t.text}"
                        </blockquote>
                        <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-zinc-500">
                          Verified Client • SAMBRAMA
                        </p>
                      </figure>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>

              <div className="mt-10 lg:mt-0" data-aos="zoom-in-left">
                <div className="lux-glass rounded-3xl border border-[color:var(--gold)]/40 p-6 shadow-2xl shadow-[color:var(--maroon)]/15">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                    Why Families Trust Us
                  </p>
                  <ul className="mt-4 space-y-3 text-sm text-zinc-800">
                    <li className="flex gap-2">
                      <span className="mt-1 text-[color:var(--gold)]">◆</span>
                      <span>
                        Dedicated planners for rituals, decor, hospitality and logistics—so
                        every detail has an owner.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1 text-[color:var(--gold)]">◆</span>
                      <span>
                        Trusted vendors pan-India for photography, makeup, artists, AV and
                        floral production.
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <span className="mt-1 text-[color:var(--gold)]">◆</span>
                      <span>
                        Clear timelines, checklists and budgets shared upfront for complete
                        transparency.
                      </span>
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={() => scrollToId("contact")}
                    className="gold-shimmer mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[color:var(--maroon)] via-[#9b2344] to-[color:var(--maroon)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--cream)] shadow-md shadow-[color:var(--maroon)]/40"
                  >
                    Schedule a Consultation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="bg-gradient-to-b from-white via-[color:var(--cream)] to-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
              <div data-aos="fade-right">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
                  Contact
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
                  Share Your Dream Celebration With Us
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                  Tell us about your rituals, guest count, venue, and aesthetic—we&apos;ll
                  respond with a tailored concept, moodboard and investment range.
                </p>

                <div className="mt-8 grid gap-4 text-sm sm:grid-cols-2">
                  <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      Phone
                    </p>
                    <p className="mt-2 font-semibold text-zinc-900">
                      +91 8197935982
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Call or WhatsApp for quick queries.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                      Email
                    </p>
                    <p className="mt-2 font-semibold text-zinc-900">
                      hello@shubhamasthuevents.com
                    </p>
                    <p className="mt-1 text-[11px] text-zinc-500">
                      Share brief, venues, dates & references.
                    </p>
                  </div>
                </div>
              </div>

              <div data-aos="fade-left" className="lg:justify-self-end">
                <form
                  className="lux-glass rounded-3xl border border-black/5 p-6 shadow-2xl shadow-black/10 sm:p-7"
                  onSubmit={handleEnquirySubmit}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--maroon)]">
                    Enquiry Form
                  </p>
                  <p className="mt-2 text-xs text-zinc-600">
                    Fill in the details below. We usually reply within 24 business hours.
                  </p>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <input
                        required
                        id="name"
                        name="name"
                        placeholder=" "
                        className="peer w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                      />
                      <label
                        htmlFor="name"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Full Name
                      </label>
                    </div>

                    <div className="relative">
                      <input
                        required
                        id="phone"
                        name="phone"
                        inputMode="tel"
                        placeholder=" "
                        className="peer w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                      />
                      <label
                        htmlFor="phone"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Phone (WhatsApp)
                      </label>
                    </div>

                    <div className="relative">
                      <input
                        required
                        id="email"
                        name="email"
                        type="email"
                        placeholder=" "
                        className="peer w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                      />
                      <label
                        htmlFor="email"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Email
                      </label>
                    </div>

                    <div className="relative">
                      <select
                        id="eventType"
                        name="eventType"
                        required
                        className="peer w-full appearance-none rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select event type
                        </option>
                        <option>Wedding</option>
                        <option>Engagement</option>
                        <option>Baby Shower</option>
                        <option>Birthday Party</option>
                        <option>Anniversary Celebration</option>
                        <option>Housewarming (Griha Pravesh)</option>
                        <option>Naming Ceremony</option>
                        <option>Corporate Event</option>
                        <option>Traditional Function</option>
                        <option>Other Celebration</option>
                      </select>
                      <label
                        htmlFor="eventType"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Event Type
                      </label>
                    </div>

                    <div className="relative sm:col-span-2">
                      <input
                        id="date"
                        name="date"
                        type="date"
                        placeholder=" "
                        className="peer w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                      />
                      <label
                        htmlFor="date"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Preferred Date(s)
                      </label>
                    </div>

                    <div className="relative sm:col-span-2">
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        placeholder=" "
                        className="peer w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-[color:var(--gold)]/30 transition focus:ring-4"
                      />
                      <label
                        htmlFor="message"
                        className="pointer-events-none absolute left-4 top-3 origin-[0] rounded-full bg-white px-2 text-[11px] font-medium text-zinc-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-focus:-translate-y-3 peer-focus:scale-90 peer-focus:text-[color:var(--maroon)]"
                      >
                        Share your venues, rituals, decor style & guest count
                      </label>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      disabled={isSubmittingEnquiry}
                      className="gold-shimmer inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[color:var(--maroon)] via-[#9b2344] to-[color:var(--maroon)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--cream)] shadow-md shadow-[color:var(--maroon)]/40 hover:brightness-105 disabled:cursor-wait disabled:opacity-70"
                    >
                      {isSubmittingEnquiry ? "Sending…" : "Submit Enquiry"}
                    </button>
                    <p className="text-[11px] text-zinc-500">
                      By submitting, you consent to us contacting you over call, WhatsApp or
                      email.
                    </p>
                  </div>
                  {enquiryFeedback && (
                    <p
                      role={enquiryFeedback.type === "error" ? "alert" : "status"}
                      className={`mt-4 text-xs ${
                        enquiryFeedback.type === "error" ? "text-red-700" : "text-emerald-800"
                      }`}
                    >
                      {enquiryFeedback.message}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/5 bg-white py-10 text-xs text-zinc-600 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:justify-between lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/sambrama-logo.jpeg"
                alt=""
                className="h-10 w-10 rounded-full border border-[color:var(--gold)]/70 object-cover shadow-sm"
              />
              <div>
                <p className="font-display text-sm font-semibold text-[color:var(--maroon)]">
                  SAMBRAMA
                </p>
                <p className="text-[11px] text-zinc-500">
                  Luxury Indian Wedding & Event Management Studio
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-[11px] leading-relaxed text-zinc-600">
              Based in Bangalore and executing across India—temple towns, palaces, resorts and
              city hotels. We bring a calm, detail-obsessed approach to your most sacred days.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:gap-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-800">
                Quick Links
              </p>
              <div className="mt-3 space-y-1.5">
                {navItems.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigateTo(item.href)}
                    className="block text-[11px] text-zinc-600 transition hover:text-[color:var(--maroon)]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-800">
                Services
              </p>
              <ul className="mt-3 space-y-1.5 text-[11px] text-zinc-600">
                <li>Wedding Planning</li>
                <li>Engagement & Reception</li>
                <li>Housewarming (Griha Pravesh)</li>
                <li>Naming Ceremony</li>
                <li>Corporate Events</li>
                <li>Birthday & Private Events</li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-800">
                Social
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Instagram", "Facebook", "YouTube"].map((s) => (
                  <a
                    key={s}
                    href="#"
                    className="inline-flex items-center justify-center rounded-full border border-black/10 bg-[color:var(--cream)] px-3 py-1.5 text-[11px] font-semibold text-zinc-700 transition hover:border-[color:var(--gold)]/60 hover:text-[color:var(--maroon)]"
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-7xl flex-col items-center justify-between gap-2 border-t border-black/5 px-4 pt-5 text-[10px] text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} SAMBRAMA. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-2">
            <span>Bangalore • Temple towns • Destination weddings across India</span>
            <span aria-hidden="true">·</span>
            <a href="/admin" className="transition hover:text-[color:var(--maroon)]">Admin dashboard</a>
          </p>
        </div>
      </footer>

      <a
        href="https://wa.me/919000000000?text=Hi%20SAMBRAMA%2C%20I%27d%20like%20to%20plan%20a%20celebration."
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-24 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-black/40 transition hover:scale-105 sm:bottom-28"
        aria-label="Chat on WhatsApp"
      >
        <span className="text-lg">💬</span>
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[color:var(--gold)] to-[#a5833a] text-xs font-semibold text-[#1A1A1A] shadow-lg shadow-black/40 transition hover:-translate-y-0.5 hover:brightness-110 sm:bottom-8"
          aria-label="Back to top"
        >
          ↑
        </button>
      )}
    </div>
  );
}
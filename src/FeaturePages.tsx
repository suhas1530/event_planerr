import { useMemo, useState, type FormEvent, type ReactNode } from "react";

type Category = {
  name: string;
  description: string;
};

const vendorCategories: Category[] = [
  { name: "Wedding Venues", description: "Halls, resorts and celebration spaces" },
  { name: "Catering", description: "Menus and hospitality for your guests" },
  { name: "Photography", description: "Photography and videography teams" },
  { name: "Decorations", description: "Floral, stage and venue styling" },
  { name: "Makeup Artists", description: "Bridal and occasion styling" },
  { name: "Mehendi Artists", description: "Traditional and contemporary designs" },
  { name: "Entertainment", description: "Music, DJs and live performances" },
  { name: "Wedding Planners", description: "Planning and event coordination" },
  { name: "Convention Centres", description: "Flexible spaces for larger gatherings" },
  { name: "Transportation", description: "Guest and event transportation" },
  { name: "Ritual Services", description: "Priests and ceremony arrangements" },
  { name: "Invitations", description: "Printed and digital invitations" },
];

const allocationCategories = [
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

const quickPrompts = [
  "Plan my wedding",
  "Create a budget",
  "Find a venue",
  "Build an event checklist",
];

function PageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[color:var(--cream)] text-zinc-900">
      <header className="border-b border-black/10 bg-[#1A1A1A] text-[color:var(--cream)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="SAMBRAMA home">
            <img
              src="/sambrama-logo.jpeg"
              alt=""
              className="h-11 w-11 rounded-full border border-[color:var(--gold)]/70 object-cover"
            />
            <span>
              <span className="block font-display text-sm font-semibold tracking-[0.16em]">
                SAMBRAMA
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.18em] text-white/55">
                Celebrate beautifully
              </span>
            </span>
          </a>
          <nav aria-label="Feature pages" className="flex flex-wrap gap-2 text-xs">
            <a className="rounded-full px-3 py-2 text-white/75 hover:text-[color:var(--gold)]" href="/">
              Home
            </a>
            <a className="rounded-full px-3 py-2 text-white/75 hover:text-[color:var(--gold)]" href="/vendors">
              Vendors
            </a>
            <a className="rounded-full px-3 py-2 text-white/75 hover:text-[color:var(--gold)]" href="/ai-assistant">
              AI Assistant
            </a>
            <a className="rounded-full px-3 py-2 text-white/75 hover:text-[color:var(--gold)]" href="/budget-planner">
              Budget Planner
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[color:var(--maroon)]">
              {eyebrow}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
              {description}
            </p>
          </div>
        </section>
        {children}
      </main>

      <footer className="border-t border-black/5 bg-white px-4 py-6 text-center text-xs text-zinc-500">
        <a href="/" className="font-medium text-[color:var(--maroon)] hover:underline">
          ← Back to SAMBRAMA home
        </a>
        <p className="mt-2">© {new Date().getFullYear()} SAMBRAMA</p>
      </footer>
    </div>
  );
}

export function VendorDirectoryPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All categories");
  const [location, setLocation] = useState("All locations");

  const visibleCategories = useMemo(
    () =>
      vendorCategories.filter((category) => {
        const matchesQuery = `${category.name} ${category.description}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesCategory =
          selectedCategory === "All categories" || category.name === selectedCategory;
        return matchesQuery && matchesCategory;
      }),
    [query, selectedCategory],
  );

  return (
    <PageShell
      eyebrow="Vendor marketplace"
      title="Find the right team for your celebration."
      description="Explore the services you may need, then contact SAMBRAMA to discuss your event. This frontend preview does not show live vendor profiles or availability."
    >
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-4 rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-medium text-zinc-700">
              Search vendors or services
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try catering or photography"
                className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
              />
            </label>
            <label className="text-xs font-medium text-zinc-700">
              Service category
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
              >
                <option>All categories</option>
                {vendorCategories.map((category) => (
                  <option key={category.name}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium text-zinc-700">
              Location
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
              >
                {[
                  "All locations",
                  "Bengaluru",
                  "Mysuru",
                  "Mandya",
                  "Hassan",
                  "Mangaluru",
                  "Udupi",
                  "Kodagu",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-8 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">Browse service categories</h2>
              <p className="mt-1 text-xs text-zinc-500">
                {visibleCategories.length} categories
                {location !== "All locations" ? ` · ${location} selected` : ""}
              </p>
            </div>
            <a href="/#contact" className="text-xs font-semibold text-[color:var(--maroon)]">
              Contact us →
            </a>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleCategories.map((category) => (
              <article
                key={category.name}
                className="rounded-2xl border border-black/5 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[color:var(--gold)]/60 hover:shadow-lg"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--cream)] text-sm font-semibold text-[color:var(--maroon)]">
                  {category.name.slice(0, 1)}
                </span>
                <h3 className="mt-4 font-semibold">{category.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">{category.description}</p>
              </article>
            ))}
            {visibleCategories.length === 0 && (
              <p className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center text-sm text-zinc-500">
                No service categories match your search.
              </p>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-[color:var(--gold)]/30 bg-white p-5 text-sm text-zinc-600">
            Vendor profiles, prices, ratings, reviews, verification and availability require a
            connected vendor directory. No sample vendor listings are being presented as real.
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export function AiAssistantPage() {
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      prompt.trim()
        ? "Your prompt is ready, but an AI provider is not connected. Nothing was sent."
        : "Enter a planning question or choose one of the suggested prompts.",
    );
  }

  return (
    <PageShell
      eyebrow="Planning assistant"
      title="A thoughtful starting point for your plans."
      description="Use this frontend page to prepare a question or explore suggested planning prompts. It does not generate AI answers or send your text to a service."
    >
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <aside className="rounded-3xl bg-[#1A1A1A] p-6 text-[color:var(--cream)] sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)]">
              Try a prompt
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold">What would you like help with?</h2>
            <div className="mt-6 grid gap-2">
              {quickPrompts.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => {
                    setPrompt(item);
                    setNotice("");
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-white/85 transition hover:border-[color:var(--gold)]/50 hover:bg-white/10"
                >
                  {item}
                  <span className="float-right text-[color:var(--gold)]">→</span>
                </button>
              ))}
            </div>
          </aside>

          <form onSubmit={handleSubmit} className="rounded-3xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
            <label htmlFor="assistant-question" className="text-xs font-semibold text-zinc-700">
              Your planning question
            </label>
            <textarea
              id="assistant-question"
              rows={8}
              value={prompt}
              onChange={(event) => {
                setPrompt(event.target.value);
                setNotice("");
              }}
              placeholder="For example: I’m planning a wedding in Bengaluru for 300 guests…"
              className="mt-3 w-full resize-y rounded-xl border border-black/10 p-4 text-sm outline-none focus:border-[color:var(--gold)]"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-sm text-[11px] leading-relaxed text-zinc-500">
                AI responses are unavailable until an AI provider is connected.
              </p>
              <button
                type="submit"
                className="rounded-xl bg-[color:var(--maroon)] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#5e172d]"
              >
                Check assistant
              </button>
            </div>
            {notice && (
              <p role="status" className="mt-4 rounded-xl bg-[color:var(--cream)] p-3 text-xs text-zinc-700">
                {notice}
              </p>
            )}
          </form>
        </div>
      </section>
    </PageShell>
  );
}

export function BudgetPlannerPage() {
  const [eventName, setEventName] = useState("");
  const [celebration, setCelebration] = useState("Wedding");
  const [location, setLocation] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState(300);
  const [total, setTotal] = useState(1500000);
  const [edits, setEdits] = useState<Record<string, number>>({});

  const allocations = allocationCategories.map((category) => ({
    ...category,
    amount: edits[category.name] ?? Math.round(total * category.share),
  }));
  const allocated = allocations.reduce((sum, item) => sum + item.amount, 0);
  const remaining = total - allocated;

  return (
    <PageShell
      eyebrow="Budget planner"
      title="Plan your celebration budget with clarity."
      description="Enter event details and adjust suggested category allocations. This interactive planner runs in your browser only; plans are not saved to an account."
    >
      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className="rounded-3xl border border-black/5 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="font-display text-2xl font-semibold">Event details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-medium text-zinc-700 sm:col-span-2">
                  Event name
                  <input
                    value={eventName}
                    onChange={(event) => setEventName(event.target.value)}
                    placeholder="e.g. Ananya & Kiran’s wedding"
                    className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  />
                </label>
                <label className="text-xs font-medium text-zinc-700">
                  Celebration type
                  <select
                    value={celebration}
                    onChange={(event) => setCelebration(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  >
                    {[
                      "Wedding",
                      "Engagement",
                      "Baby Shower",
                      "Birthday",
                      "Anniversary",
                      "Housewarming",
                      "Naming Ceremony",
                      "Corporate Event",
                    ].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-zinc-700">
                  Location
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or town"
                    className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  />
                </label>
                <label className="text-xs font-medium text-zinc-700">
                  Event date
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(event) => setEventDate(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  />
                </label>
                <label className="text-xs font-medium text-zinc-700">
                  Number of guests
                  <input
                    type="number"
                    min="1"
                    value={guestCount}
                    onChange={(event) => setGuestCount(Math.max(1, Number(event.target.value) || 1))}
                    className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  />
                </label>
                <label className="text-xs font-medium text-zinc-700 sm:col-span-2">
                  Estimated total budget (₹)
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={total}
                    onChange={(event) => {
                      setTotal(Math.max(0, Number(event.target.value) || 0));
                      setEdits({});
                    }}
                    className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]"
                  />
                </label>
              </div>
            </section>

            <section className="rounded-3xl bg-[#1A1A1A] p-5 text-[color:var(--cream)] shadow-xl shadow-black/10 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[color:var(--gold)]">
                    {eventName || `${celebration} budget`}
                  </p>
                  <p className="mt-2 text-xs text-white/60">
                    {location || "Location not set"} · {guestCount.toLocaleString("en-IN")} guests
                    {eventDate ? ` · ${eventDate}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-white/50">Remaining</p>
                  <p className={`mt-1 text-lg font-semibold ${remaining < 0 ? "text-red-300" : "text-[color:var(--gold)]"}`}>
                    {remaining < 0 ? "−" : ""}₹{Math.abs(remaining).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs text-white/60">
                Total budget: ₹{total.toLocaleString("en-IN")} · Planned: ₹{allocated.toLocaleString("en-IN")}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {allocations.map((item) => (
                  <label key={item.name} className="text-[11px] font-medium text-white/70">
                    {item.name}
                    <div className="mt-1 flex items-center rounded-lg border border-white/15 bg-white/5 px-3">
                      <span className="text-white/45">₹</span>
                      <input
                        type="number"
                        min="0"
                        value={item.amount}
                        aria-label={`${item.name} budget allocation`}
                        onChange={(event) =>
                          setEdits((current) => ({
                            ...current,
                            [item.name]: Math.max(0, Number(event.target.value) || 0),
                          }))
                        }
                        className="w-full bg-transparent px-2 py-2 text-xs text-white outline-none"
                      />
                    </div>
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setEdits({})}
                className="mt-5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10"
              >
                Reset suggested allocations
              </button>
              <p className="mt-4 text-[10px] leading-relaxed text-white/45">
                Suggested splits are a starting point only. Confirm all costs with your vendors.
                This plan is not saved and is not based on vendor quotes.
              </p>
            </section>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

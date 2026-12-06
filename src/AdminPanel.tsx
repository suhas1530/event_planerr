import { useEffect, useMemo, useState, type FormEvent } from "react";

type AdminSection = "Overview" | "Enquiries" | "Events" | "Vendors";
type EnquiryStatus = "New" | "In progress" | "Contacted";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  message: string;
  createdAt: string;
  status: EnquiryStatus;
};

type EnquiriesResponse = {
  items: Enquiry[];
  total: number;
  newCount: number;
};

const upcomingEvents = [
  { name: "Rao Wedding", type: "Wedding · Bengaluru", date: "18 Feb 2027", progress: 78 },
  { name: "Nisha & Vikram", type: "Engagement · Mysuru", date: "04 Mar 2027", progress: 52 },
  { name: "Krishnan Reception", type: "Reception · Bengaluru", date: "21 Mar 2027", progress: 34 },
];

const navItems: { label: AdminSection; icon: string }[] = [
  { label: "Overview", icon: "⌂" },
  { label: "Enquiries", icon: "✉" },
  { label: "Events", icon: "▦" },
  { label: "Vendors", icon: "◇" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function responseError(response: Response, fallback: string) {
  const body: unknown = await response.json();
  return isRecord(body) && typeof body.error === "string" ? body.error : fallback;
}

function formatReceived(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [apiError, setApiError] = useState("");
  const [section, setSection] = useState<AdminSection>("Overview");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [totalEnquiries, setTotalEnquiries] = useState(0);
  const [newEnquiryCount, setNewEnquiryCount] = useState(0);
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/session", { credentials: "same-origin" });
        if (response.status === 401) {
          if (active) setIsAuthenticated(false);
          return;
        }
        if (!response.ok) {
          throw new Error(await responseError(response, "Unable to check your session."));
        }
        if (active) setIsAuthenticated(true);
      } catch (error) {
        if (active) {
          setLoginError(
            error instanceof Error ? error.message : "Unable to connect to the admin service.",
          );
        }
      } finally {
        if (active) setIsCheckingSession(false);
      }
    }

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    async function loadEnquiries() {
      setIsLoadingEnquiries(true);
      setApiError("");
      try {
        const response = await fetch("/api/enquiries", { credentials: "same-origin" });
        if (response.status === 401) {
          if (active) setIsAuthenticated(false);
          return;
        }
        if (!response.ok) {
          throw new Error(await responseError(response, "Unable to load enquiries."));
        }
        const result = (await response.json()) as EnquiriesResponse;
        if (active) {
          setEnquiries(result.items);
          setTotalEnquiries(result.total);
          setNewEnquiryCount(result.newCount);
        }
      } catch (error) {
        if (active) {
          setApiError(error instanceof Error ? error.message : "Unable to load enquiries.");
        }
      } finally {
        if (active) setIsLoadingEnquiries(false);
      }
    }

    void loadEnquiries();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const filteredEnquiries = useMemo(
    () =>
      enquiries.filter((enquiry) =>
        `${enquiry.name} ${enquiry.email} ${enquiry.phone} ${enquiry.eventType} ${enquiry.status}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [enquiries, query],
  );

  async function updateEnquiryStatus(id: string, status: EnquiryStatus) {
    setApiError("");
    try {
      const response = await fetch(`/api/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status }),
      });
      if (response.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      if (!response.ok) {
        throw new Error(await responseError(response, "Unable to update enquiry status."));
      }

      const previous = enquiries.find((enquiry) => enquiry.id === id);
      setEnquiries((current) =>
        current.map((enquiry) => (enquiry.id === id ? { ...enquiry, status } : enquiry)),
      );
      if (previous?.status !== status) {
        if (previous?.status === "New") setNewEnquiryCount((count) => Math.max(0, count - 1));
        if (status === "New") setNewEnquiryCount((count) => count + 1);
      }
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Unable to update enquiry status.");
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmittingLogin(true);
    setLoginError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: username, password }),
      });
      if (!response.ok) {
        throw new Error(await responseError(response, "Email or password is incorrect."));
      }
      setIsAuthenticated(true);
      setPassword("");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Unable to sign in right now.");
    } finally {
      setIsSubmittingLogin(false);
    }
  }

  async function handleLogout() {
    setApiError("");
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) {
        throw new Error(await responseError(response, "Unable to sign out."));
      }
      setIsAuthenticated(false);
      setEnquiries([]);
      setTotalEnquiries(0);
      setNewEnquiryCount(0);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Unable to sign out.");
    }
  }

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5] text-sm text-zinc-500">
        Checking admin session…
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-4 py-10 text-[#262822]">
        <section className="w-full max-w-md rounded-3xl border border-black/[0.06] bg-white p-7 shadow-xl shadow-black/[0.04] sm:p-9">
          <a href="/" className="mb-8 flex items-center gap-3">
            <img
              src="/sambrama-logo.jpeg"
              alt=""
              className="h-11 w-11 rounded-full border border-[#d6b66f] object-cover"
            />
            <span>
              <span className="block font-display text-sm font-bold tracking-[0.12em]">SAMBRAMA</span>
              <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-zinc-400">Admin workspace</span>
            </span>
          </a>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-500">Sign in to manage your events and enquiries.</p>
          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            <div>
              <label htmlFor="admin-username" className="mb-2 block text-xs font-medium text-zinc-700">Email address</label>
              <input
                id="admin-username"
                type="email"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm outline-none transition focus:border-[#6b1d2f] focus:ring-2 focus:ring-[#6b1d2f]/10"
                placeholder="admin@sambrama.com"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-xs font-medium text-zinc-700">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm outline-none transition focus:border-[#6b1d2f] focus:ring-2 focus:ring-[#6b1d2f]/10"
                placeholder="Enter your password"
              />
            </div>
            {loginError && <p role="alert" className="text-xs font-medium text-red-700">{loginError}</p>}
            <button
              type="submit"
              disabled={isSubmittingLogin}
              className="w-full rounded-xl bg-[#6b1d2f] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#541626] disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmittingLogin ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <a href="/" className="mt-6 block text-center text-xs text-zinc-500 transition hover:text-[#6b1d2f]">← Back to SAMBRAMA website</a>
          <p className="mt-6 border-t border-zinc-100 pt-4 text-center text-[10px] leading-relaxed text-zinc-400">
            Admin access is verified on the server. Your session expires after 8 hours.
          </p>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-[#262822] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="flex flex-col border-r border-black/[0.06] bg-white lg:fixed lg:inset-y-0 lg:w-[248px]">
        <a href="/" className="flex items-center gap-3 border-b border-black/[0.06] px-6 py-6">
          <img
            src="/sambrama-logo.jpeg"
            alt=""
            className="h-10 w-10 rounded-full border border-[#d6b66f] object-cover"
          />
          <span>
            <span className="block font-display text-sm font-bold tracking-[0.12em]">SAMBRAMA</span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-zinc-400">Admin workspace</span>
          </span>
        </a>
        <div className="flex gap-2 overflow-x-auto px-3 py-5 lg:flex-col">
          <p className="hidden px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400 lg:block">Workspace</p>
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setSection(item.label)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                section === item.label ? "bg-[#f7edf0] text-[#6b1d2f]" : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
              }`}
            >
              <span className="w-5 text-center text-lg">{item.icon}</span>
              {item.label}
              {item.label === "Enquiries" && newEnquiryCount > 0 && (
                <span className="ml-auto rounded-full bg-[#6b1d2f] px-2 py-0.5 text-[10px] font-semibold text-white">{newEnquiryCount}</span>
              )}
            </button>
          ))}
        </div>
        <div className="mt-auto hidden border-t border-black/[0.06] p-5 lg:block">
          <a href="/" className="text-xs font-medium text-zinc-500 transition hover:text-[#6b1d2f]">← Back to SAMBRAMA website</a>
        </div>
      </aside>

      <main className="min-w-0 lg:col-start-2">
        <header className="flex items-center justify-between border-b border-black/[0.06] bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs text-zinc-400">Workspace / {section}</p>
            <h1 className="mt-1 text-lg font-semibold">{section === "Overview" ? "Good morning, Admin" : section}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-semibold">SAMBRAMA Team</span>
              <span className="block text-[10px] text-zinc-400">Administrator</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2e7d4] text-xs font-semibold text-[#6b1d2f]">ST</span>
            <button type="button" onClick={() => void handleLogout()} className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-600 transition hover:border-[#6b1d2f] hover:text-[#6b1d2f]">Sign out</button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
          {apiError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {apiError}
            </p>
          )}
          {section === "Overview" && (
            <>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-sm text-zinc-500">Here’s what’s happening with your events today.</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(new Date())}
                  </p>
                </div>
                <button type="button" onClick={() => setSection("Enquiries")} className="rounded-lg bg-[#6b1d2f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#541626]">View enquiries →</button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: "Total enquiries", value: totalEnquiries.toString(), note: `${newEnquiryCount} need attention`, icon: "✉" },
                  { label: "Upcoming events", value: "12", note: "Across the next 90 days", icon: "▦" },
                  { label: "Active vendors", value: "28", note: "4 awaiting review", icon: "◇" },
                  { label: "This month", value: "₹8.4L", note: "Projected event value", icon: "↗" },
                ].map((stat) => (
                  <article key={stat.label} className="rounded-2xl border border-black/[0.06] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-zinc-500">{stat.label}</p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f7edf0] text-base text-[#6b1d2f]">{stat.icon}</span>
                    </div>
                    <p className="mt-4 text-2xl font-semibold tracking-tight">{stat.value}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">{stat.note}</p>
                  </article>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                <section className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
                  <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
                    <div><h2 className="text-sm font-semibold">Recent enquiries</h2><p className="mt-1 text-xs text-zinc-400">Latest requests from prospective clients</p></div>
                    <button type="button" onClick={() => setSection("Enquiries")} className="text-xs font-semibold text-[#6b1d2f]">View all</button>
                  </div>
                  <EnquiryTable
                    enquiries={filteredEnquiries.slice(0, 4)}
                    onStatusChange={updateEnquiryStatus}
                    isLoading={isLoadingEnquiries}
                  />
                </section>
                <section className="rounded-2xl border border-black/[0.06] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <div><h2 className="text-sm font-semibold">Upcoming events</h2><p className="mt-1 text-xs text-zinc-400">Your next celebrations</p></div>
                    <button type="button" onClick={() => setSection("Events")} className="text-xs font-semibold text-[#6b1d2f]">View all</button>
                  </div>
                  <div className="mt-5 space-y-5">
                    {upcomingEvents.map((event) => (
                      <article key={event.name}>
                        <div className="flex items-start justify-between gap-3">
                          <div><h3 className="text-xs font-semibold">{event.name}</h3><p className="mt-1 text-[11px] text-zinc-400">{event.type}</p></div>
                          <span className="whitespace-nowrap text-[10px] text-zinc-500">{event.date}</span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100"><div className="h-full rounded-full bg-[#a67c3e]" style={{ width: `${event.progress}%` }} /></div>
                        <p className="mt-1 text-right text-[10px] text-zinc-400">{event.progress}% planned</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {section === "Enquiries" && (
            <section className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
              <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] p-5 sm:flex-row sm:items-center">
                <div><h2 className="text-sm font-semibold">Client enquiries</h2><p className="mt-1 text-xs text-zinc-400">Review requests and keep follow-ups up to date.</p></div>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search enquiries..." className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs outline-none focus:border-[#6b1d2f] sm:w-56" />
              </div>
              <EnquiryTable
                enquiries={filteredEnquiries}
                onStatusChange={updateEnquiryStatus}
                isLoading={isLoadingEnquiries}
              />
            </section>
          )}

          {section === "Events" && (
            <section className="rounded-2xl border border-black/[0.06] bg-white p-5">
              <h2 className="text-sm font-semibold">Event schedule</h2>
              <p className="mt-1 text-xs text-zinc-400">Track planning progress for upcoming celebrations.</p>
              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {upcomingEvents.map((event) => <article key={event.name} className="rounded-xl border border-zinc-100 p-4"><p className="text-xs font-semibold">{event.name}</p><p className="mt-1 text-[11px] text-zinc-400">{event.type} · {event.date}</p><p className="mt-4 text-xs text-zinc-500">{event.progress}% planned</p><div className="mt-2 h-1.5 rounded-full bg-zinc-100"><div className="h-1.5 rounded-full bg-[#a67c3e]" style={{ width: `${event.progress}%` }} /></div></article>)}
              </div>
            </section>
          )}

          {section === "Vendors" && (
            <section className="rounded-2xl border border-black/[0.06] bg-white p-5">
              <h2 className="text-sm font-semibold">Vendor directory</h2>
              <p className="mt-1 text-xs text-zinc-400">A quick overview of service partners in your network.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {[["Aaradhya Decor", "Decor & flowers", "Verified"], ["Golden Plate Catering", "Catering", "Verified"], ["Moments Studio", "Photography", "Review pending"], ["Swar Events", "Entertainment", "Verified"]].map(([name, category, status]) => (
                  <article key={name} className="flex items-center gap-3 rounded-xl border border-zinc-100 p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7edf0] font-display text-sm font-semibold text-[#6b1d2f]">{name[0]}</span>
                    <div className="min-w-0"><h3 className="truncate text-xs font-semibold">{name}</h3><p className="mt-1 text-[11px] text-zinc-400">{category}</p></div>
                    <span className={`ml-auto whitespace-nowrap text-[10px] ${status === "Verified" ? "text-emerald-700" : "text-amber-700"}`}>{status}</span>
                  </article>
                ))}
              </div>
            </section>
          )}
          <p className="text-center text-[10px] text-zinc-400">
            Enquiries are stored in MongoDB. Event and vendor sections are not yet connected to database records.
          </p>
        </div>
      </main>
    </div>
  );
}

function EnquiryTable({
  enquiries,
  onStatusChange,
  isLoading,
}: {
  enquiries: Enquiry[];
  onStatusChange: (id: string, status: EnquiryStatus) => Promise<void>;
  isLoading: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] text-left">
        <thead className="bg-zinc-50/80 text-[10px] uppercase tracking-[0.12em] text-zinc-400">
          <tr>
            <th className="px-5 py-3 font-medium">Client & requirements</th>
            <th className="px-4 py-3 font-medium">Event</th>
            <th className="px-4 py-3 font-medium">Event date</th>
            <th className="px-4 py-3 font-medium">Received</th>
            <th className="px-5 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {enquiries.map((enquiry) => (
            <tr key={enquiry.id} className="text-xs">
              <td className="max-w-[360px] px-5 py-4">
                <p className="font-semibold text-zinc-800">{enquiry.name}</p>
                <p className="mt-1 text-[10px] text-zinc-500">
                  <a href={`mailto:${enquiry.email}`} className="hover:text-[#6b1d2f]">{enquiry.email}</a>
                  {" · "}
                  <a href={`tel:${enquiry.phone}`} className="hover:text-[#6b1d2f]">{enquiry.phone}</a>
                </p>
                {enquiry.message && (
                  <p title={enquiry.message} className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-zinc-400">
                    {enquiry.message}
                  </p>
                )}
              </td>
              <td className="px-4 py-4 text-zinc-600">{enquiry.eventType}</td>
              <td className="whitespace-nowrap px-4 py-4 text-zinc-500">
                {enquiry.eventDate
                  ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                      new Date(`${enquiry.eventDate}T00:00:00`),
                    )
                  : "Not set"}
              </td>
              <td className="whitespace-nowrap px-4 py-4 text-zinc-400">{formatReceived(enquiry.createdAt)}</td>
              <td className="px-5 py-4">
                <select
                  aria-label={`Update status for ${enquiry.name}`}
                  value={enquiry.status}
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value === "New" || value === "In progress" || value === "Contacted") {
                      void onStatusChange(enquiry.id, value);
                    }
                  }}
                  className="rounded-full border-0 bg-zinc-50 px-2.5 py-1.5 text-[10px] font-medium text-zinc-600 outline-none focus:ring-1 focus:ring-[#6b1d2f]"
                >
                  <option>New</option>
                  <option>In progress</option>
                  <option>Contacted</option>
                </select>
              </td>
            </tr>
          ))}
          {!isLoading && enquiries.length === 0 && (
            <tr>
              <td colSpan={5} className="px-5 py-10 text-center text-xs text-zinc-400">
                No enquiries found.
              </td>
            </tr>
          )}
          {isLoading && enquiries.length === 0 && (
            <tr>
              <td colSpan={5} className="px-5 py-10 text-center text-xs text-zinc-400">
                Loading enquiries…
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

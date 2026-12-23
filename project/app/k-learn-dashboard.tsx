"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpenText,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  LayoutDashboard,
  List,
  LockKeyhole,
  Plus,
  RefreshCw,
  Search,
  UsersRound,
  X,
  Menu,
  Pencil,
  CircleCheck,
  CircleHelp,
} from "lucide-react";
import {
  addToCalendar,
  createService,
  demoDate,
  exportRoster,
  getBookings,
  recordBooking,
  resetDemo,
  type Booking,
  type ClassItem,
  type Registration,
} from "../lib/class-data";
import { isUpcoming, koreaNow, levels, type ClassInput } from "../lib/validation";
import "./dashboard.css";

type View = "classes" | "schedule" | "bookings" | "overview";
type ModalState =
  | { type: "edit"; item?: ClassItem }
  | { type: "register"; item: ClassItem }
  | { type: "roster"; item: ClassItem }
  | { type: "confirm"; booking: Booking }
  | { type: "access" }
  | { type: "cancel"; item: ClassItem }
  | null;
const formatDate = (
  date: string,
  options: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" },
) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(
    new Date(date + "T12:00:00Z"),
  );
const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Please try again.";
const percentage = (item: ClassItem) =>
  Math.min(100, Math.round((item.registrationCount / item.capacity) * 100));
const levelTone = (level: string) =>
  ({
    Beginner: "mint",
    Intermediate: "blue",
    Advanced: "purple",
    "TOPIK I": "yellow",
    "TOPIK II": "purple",
  })[level] || "blue";
const statusLabel = (item: ClassItem) =>
  item.status === "published" && !isUpcoming(item)
    ? "Completed"
    : item.status === "published" && item.remainingSeats === 0
      ? "Full"
      : item.status[0].toUpperCase() + item.status.slice(1);

export function KLearnDashboard({ demo = false }: { demo?: boolean }) {
  const service = useMemo(() => createService(demo), [demo]);
  const [teacher, setTeacher] = useState(false);
  const [key, setKey] = useState("");
  const [view, setView] = useState<View>("classes");
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("soonest");
  const [modal, setModal] = useState<ModalState>(null);
  const [mobile, setMobile] = useState(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const items = await service.list(teacher, key);
      if (id === requestId.current) {
        setClasses(items);
        setBookings(getBookings(demo));
      }
    } catch (err) {
      if (id === requestId.current) {
        setClasses([]);
        setError(errorText(err));
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [service, teacher, key, demo]);

  const invalidateRequests = useCallback(() => {
    requestId.current++;
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => {
      clearTimeout(timer);
      invalidateRequests();
    };
  }, [refresh, invalidateRequests]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5500);
    return () => clearTimeout(timer);
  }, [notice]);

  // Optional WebMCP read-only discovery; no agent-triggered teacher mutations.
  useEffect(() => {
    if (demo) return;
    type Tool = {
      name: string;
      title: string;
      description: string;
      inputSchema: object;
      annotations: object;
      execute: () => Promise<unknown>;
    };
    const context = (
      document as Document & {
        modelContext?: { registerTool: (tool: Tool, options: { signal: AbortSignal }) => unknown };
      }
    ).modelContext;
    if (!context?.registerTool) return;
    const controller = new AbortController();
    try {
      void Promise.resolve(
        context.registerTool(
          {
            name: "list_published_classes",
            title: "List Korean classes",
            description: "Return upcoming Korean classes and available seats.",
            inputSchema: { type: "object", properties: {}, additionalProperties: false },
            annotations: { readOnlyHint: true, untrustedContentHint: true },
            execute: () => service.list(false),
          },
          { signal: controller.signal },
        ),
      ).catch(console.warn);
    } catch (err) {
      console.warn("Optional WebMCP unavailable", err);
    }
    return () => controller.abort();
  }, [service, demo]);

  function navigate(next: View) {
    setView(next);
    setQuery("");
    setLevel("All");
    setStatus("All");
    setMobile(false);
  }
  function switchRole(next: boolean, accessKey = "") {
    requestId.current++;
    setClasses([]);
    setError("");
    setLoading(true);
    setTeacher(next);
    setKey(accessKey);
    navigate(next ? "overview" : "classes");
  }
  function openTeacher() {
    if (teacher) return;
    if (demo) switchRole(true);
    else setModal({ type: "access" });
  }
  const sorted = useMemo(
    () =>
      classes
        .filter((item) => {
          const matches = (item.title + " " + item.description + " " + item.level)
            .toLowerCase()
            .includes(query.toLowerCase().trim());
          return (
            matches &&
            (level === "All" || item.level === level) &&
            (status === "All" ||
              (status === "available"
                ? item.status === "published" && item.remainingSeats > 0 && isUpcoming(item)
                : item.status === status))
          );
        })
        .sort((a, b) =>
          sort === "seats"
            ? b.remainingSeats - a.remainingSeats
            : sort === "title"
              ? a.title.localeCompare(b.title)
              : (a.classDate + a.startTime).localeCompare(b.classDate + b.startTime),
        ),
    [classes, query, level, status, sort],
  );
  const upcoming = classes.filter((item) => item.status === "published" && isUpcoming(item));
  const seats = upcoming.reduce((sum, item) => sum + item.remainingSeats, 0);
  const registered = classes.reduce((sum, item) => sum + item.registrationCount, 0);
  const capacity = upcoming.reduce((sum, item) => sum + item.capacity, 0);
  const fill = capacity ? Math.round(((capacity - seats) / capacity) * 100) : 0;

  async function changeStatus(item: ClassItem, nextStatus: ClassInput["status"]) {
    setBusy(item.id);
    try {
      await service.save({ ...item, status: nextStatus }, item.id, key);
      setModal(null);
      setNotice(`Class ${nextStatus === "draft" ? "moved to draft" : nextStatus}.`);
      await refresh();
    } catch (err) {
      setNotice(errorText(err));
    } finally {
      setBusy(null);
    }
  }
  const nav = teacher
    ? [
        { id: "overview" as View, label: "Overview", icon: LayoutDashboard },
        { id: "classes" as View, label: "Manage classes", icon: BookOpenText },
        { id: "schedule" as View, label: "Schedule", icon: CalendarDays },
      ]
    : [
        { id: "classes" as View, label: "Explore classes", icon: BookOpenText },
        { id: "schedule" as View, label: "Schedule", icon: CalendarDays },
        { id: "bookings" as View, label: "My bookings", icon: CircleCheck },
      ];
  const heading =
    view === "schedule"
      ? "Class schedule"
      : view === "bookings"
        ? "My bookings"
        : teacher
          ? view === "overview"
            ? "Teaching overview"
            : "Manage classes"
          : "Explore Korean classes";

  return (
    <div className="kl-app">
      <aside className={`kl-sidebar ${mobile ? "mobile-open" : ""}`}>
        <div className="kl-brand">
          <span className="kl-logo">한</span>
          <div>
            <strong>
              K-Learn<span> Hub</span>
            </strong>
            <small>한국어 클래스</small>
          </div>
          <button
            className="kl-icon mobile-close"
            onClick={() => setMobile(false)}
            aria-label="Close navigation"
          >
            <X />
          </button>
        </div>
        <div className="kl-side-label">Workspace</div>
        <div className="kl-switch" aria-label="Workspace role">
          <button className={!teacher ? "active" : ""} onClick={() => teacher && switchRole(false)}>
            <GraduationCap size={17} /> Student
          </button>
          <button className={teacher ? "active" : ""} onClick={openTeacher}>
            <BookOpenText size={17} /> Teacher
          </button>
        </div>
        <nav aria-label="Main navigation">
          {nav.map((entry) => (
            <button
              key={entry.id}
              className={view === entry.id ? "selected" : ""}
              aria-current={view === entry.id ? "page" : undefined}
              onClick={() => navigate(entry.id)}
            >
              <entry.icon size={20} /> {entry.label}
              {view === entry.id && <ChevronRight size={16} className="nav-arrow" />}
            </button>
          ))}
        </nav>
        <div className="kl-side-bottom">
          {demo && (
            <div className="kl-demo-note">
              <CircleHelp size={18} />
              <div>
                <strong>Demo workspace</strong>
                <small>Sample data stays in this browser.</small>
                <button
                  onClick={() => {
                    if (window.confirm("Reset all sample classes and demo bookings?")) {
                      resetDemo();
                      void refresh();
                      setNotice("Demo data reset.");
                    }
                  }}
                >
                  Reset demo data
                </button>
              </div>
            </div>
          )}
          <div className="kl-profile">
            <div className="kl-avatar">{teacher ? "T" : "S"}</div>
            <div>
              <strong>{teacher ? "Teacher workspace" : "Student workspace"}</strong>
              <small>{demo ? "Local demonstration" : "K-Learn Hub"}</small>
            </div>
          </div>
        </div>
      </aside>
      {mobile && (
        <button
          className="kl-backdrop"
          onClick={() => setMobile(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="kl-main">
        <header className="kl-topbar">
          <div className="kl-crumb">
            <button
              className="kl-icon mobile-menu"
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </button>
            <span>{teacher ? "Teacher" : "Student"}</span>
            <ChevronRight size={15} />
            <strong>{heading}</strong>
          </div>
          <div className="kl-top-actions">
            <span className="kl-date">
              <CalendarDays size={16} />{" "}
              {formatDate(koreaNow().slice(0, 10), {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              · KST
            </span>
            <button
              className="kl-icon"
              onClick={() => void refresh()}
              disabled={loading}
              aria-label="Refresh classes"
            >
              <RefreshCw size={19} />
            </button>
          </div>
        </header>
        <main className="kl-content">
          <section className="kl-heading">
            <div>
              <p className="kl-eyebrow">{teacher ? "TEACHER WORKSPACE" : "LEARNING WORKSPACE"}</p>
              <h1>{heading}</h1>
              <p>
                {view === "bookings"
                  ? "Your booking confirmations saved on this device."
                  : view === "schedule"
                    ? "Browse class dates and times in Korea Standard Time."
                    : teacher
                      ? "Create classes, manage capacity, and track student registrations."
                      : "Find a class that fits your level and reserve a seat."}
              </p>
            </div>
            {teacher && (
              <button className="kl-button primary" onClick={() => setModal({ type: "edit" })}>
                <Plus size={19} /> New class
              </button>
            )}
          </section>
          {!teacher && view === "classes" && (
            <div className="kl-hero">
              <div>
                <span>안녕하세요! · Hello!</span>
                <h2>Make Korean part of your day.</h2>
                <p>Build confidence, one class at a time.</p>
                <button
                  className="kl-button hero-button"
                  onClick={() =>
                    document.getElementById("class-list")?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Browse classes <ArrowRight size={18} />
                </button>
              </div>
              <div className="kl-hero-art" aria-hidden="true">
                <div className="kl-language-card one">
                  <small>HELLO</small>
                  <strong>안녕</strong>
                </div>
                <div className="kl-language-card two">
                  <small>LEARN</small>
                  <strong>배우다</strong>
                </div>
                <div className="kl-language-card three">
                  <small>THANK YOU</small>
                  <strong>감사해요</strong>
                </div>
              </div>
            </div>
          )}
          {(view === "classes" || view === "overview") && (
            <section className="kl-stats" aria-label="Summary">
              <Stat
                icon={<CalendarDays />}
                title="Upcoming classes"
                value={loading || error ? "—" : upcoming.length}
                tone="mint"
              />
              <Stat
                icon={<UsersRound />}
                title={teacher ? "Total registrations" : "Available seats"}
                value={loading || error ? "—" : teacher ? registered : seats}
                tone="blue"
              />
              <Stat
                icon={teacher ? <LayoutDashboard /> : <CircleCheck />}
                title={teacher ? "Upcoming occupancy" : "My bookings"}
                value={loading || error ? "—" : teacher ? `${fill}%` : bookings.length}
                tone="purple"
              />
              {teacher && (
                <Stat
                  icon={<Pencil />}
                  title="Draft classes"
                  value={
                    loading || error
                      ? "—"
                      : classes.filter((item) => item.status === "draft").length
                  }
                  tone="yellow"
                />
              )}
            </section>
          )}
          {error ? (
            <div className="kl-empty" role="alert">
              <CircleHelp size={32} />
              <h3>Could not load classes</h3>
              <p>{error}</p>
              <button className="kl-button primary" onClick={() => void refresh()}>
                Try again
              </button>
              {teacher && !demo && (
                <button
                  className="kl-button secondary"
                  onClick={() => setModal({ type: "access" })}
                >
                  Change access key
                </button>
              )}
            </div>
          ) : loading ? (
            <div className="kl-loading" role="status">
              Loading your workspace…
            </div>
          ) : view === "bookings" ? (
            bookings.length ? (
              <div className="kl-panel">
                <div className="kl-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Class</th>
                        <th>Original date / time (KST)</th>
                        <th>Booking ID</th>
                        <th>Calendar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td>
                            <strong>{b.title}</strong>
                          </td>
                          <td>
                            {formatDate(b.classDate)} · {b.startTime}
                          </td>
                          <td>#{b.id}</td>
                          <td>
                            <button
                              className="kl-button secondary small"
                              onClick={() => addToCalendar(b)}
                            >
                              <ArrowDownToLine size={16} /> .ics
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="kl-footnote">
                  These are local confirmation receipts, not a synchronized account. Check the
                  current schedule with your teacher before attending.
                </p>
              </div>
            ) : (
              <Empty
                title="No bookings yet"
                description="Reserve your first class to see a confirmation here."
                action={
                  <button className="kl-button primary" onClick={() => navigate("classes")}>
                    Explore classes
                  </button>
                }
              />
            )
          ) : view === "schedule" ? (
            <Schedule
              classes={teacher ? classes.filter((item) => item.status !== "cancelled") : upcoming}
              onSelect={(item) =>
                setModal(teacher ? { type: "edit", item } : { type: "register", item })
              }
              teacher={teacher}
            />
          ) : (
            <section id="class-list" className="kl-list">
              <div className="kl-section-title">
                <div>
                  <h2>{teacher ? "Classes" : "Available classes"}</h2>
                  <p>
                    {sorted.length} {sorted.length === 1 ? "class" : "classes"} found
                  </p>
                </div>
                {teacher && view === "overview" && (
                  <button className="kl-button text" onClick={() => navigate("classes")}>
                    Manage classes <ArrowRight size={17} />
                  </button>
                )}
              </div>
              <div className="kl-filters">
                <label className="kl-search">
                  <Search size={19} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search classes..."
                    aria-label="Search classes"
                  />
                </label>
                <label>
                  <span className="sr-only">Level</span>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    aria-label="Filter by level"
                  >
                    <option value="All">All levels</option>
                    {[...new Set(classes.map((item) => item.level))].sort().map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className="sr-only">Status</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="All">{teacher ? "All statuses" : "All availability"}</option>
                    <option value="available">Seats available</option>
                    {teacher && (
                      <>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="cancelled">Cancelled</option>
                      </>
                    )}
                  </select>
                </label>
                <label>
                  <span className="sr-only">Sort</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort classes"
                  >
                    <option value="soonest">Soonest first</option>
                    <option value="seats">Most seats</option>
                    <option value="title">Title A–Z</option>
                  </select>
                </label>
              </div>
              {sorted.length === 0 ? (
                <Empty
                  title="No matching classes"
                  description="Try a different search or filter."
                  action={
                    <button
                      className="kl-button secondary"
                      onClick={() => {
                        setQuery("");
                        setLevel("All");
                        setStatus("All");
                      }}
                    >
                      Clear filters
                    </button>
                  }
                />
              ) : teacher ? (
                <div className="kl-panel kl-table-wrap">
                  <table className="kl-class-table">
                    <thead>
                      <tr>
                        <th>Class / Level</th>
                        <th>Schedule (KST)</th>
                        <th>Enrollment</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.title}</strong>
                            <span className="kl-table-level">{item.level}</span>
                          </td>
                          <td>
                            {formatDate(item.classDate)}
                            <span className="kl-table-level">{item.startTime}</span>
                          </td>
                          <td>
                            <div className="kl-table-progress">
                              <span>
                                {item.registrationCount}/{item.capacity}
                              </span>
                              <Progress item={item} />
                            </div>
                          </td>
                          <td>
                            <span
                              className={`kl-status ${item.status} ${item.remainingSeats === 0 ? "full" : ""}`}
                            >
                              {statusLabel(item)}
                            </span>
                          </td>
                          <td>
                            <div className="kl-row-actions">
                              <button
                                className="kl-icon"
                                aria-label={`Edit ${item.title}`}
                                title="Edit class"
                                onClick={() => setModal({ type: "edit", item })}
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                className="kl-icon"
                                aria-label={`Roster for ${item.title}`}
                                title="View roster"
                                onClick={() => setModal({ type: "roster", item })}
                              >
                                <UsersRound size={17} />
                              </button>
                              {item.status === "draft" && (
                                <button
                                  className="kl-button secondary small"
                                  disabled={busy === item.id || !isUpcoming(item)}
                                  onClick={() => void changeStatus(item, "published")}
                                >
                                  Publish
                                </button>
                              )}
                              {item.status === "published" && isUpcoming(item) && (
                                <button
                                  className="kl-button secondary small"
                                  disabled={busy === item.id}
                                  onClick={() => setModal({ type: "cancel", item })}
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="kl-cards">
                  {sorted.map((item) => (
                    <ClassCard
                      key={item.id}
                      item={item}
                      onRegister={() => setModal({ type: "register", item })}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
          <footer className="kl-footer">
            <span>K-Learn Hub · Group 7</span>
            <span>
              {demo
                ? "Demonstration only · use fictional learner details"
                : "Class times shown in KST"}
            </span>
          </footer>
        </main>
      </div>
      {notice && (
        <div className="kl-toast" role="status">
          {notice}
          <button className="kl-icon" onClick={() => setNotice("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}
      {modal?.type === "access" && (
        <AccessDialog
          onClose={() => setModal(null)}
          onSubmit={async (entered) => {
            await service.list(true, entered);
            setModal(null);
            switchRole(true, entered);
          }}
        />
      )}
      {modal?.type === "edit" && (
        <ClassDialog
          key={modal.item?.id || "new"}
          item={modal.item}
          onClose={() => setModal(null)}
          onSubmit={async (payload) => {
            await service.save(payload, modal.item?.id, key);
            setModal(null);
            setNotice(modal.item ? "Class updated." : "Class created.");
            await refresh();
          }}
        />
      )}
      {modal?.type === "register" && (
        <RegistrationDialog
          item={modal.item}
          demo={demo}
          onClose={() => setModal(null)}
          onSubmit={async (name, email) => {
            const booking = await service.register(modal.item, name, email);
            try {
              recordBooking(demo, booking);
            } catch {
              setNotice("Registered, but the receipt could not be stored on this device.");
            }
            setModal({ type: "confirm", booking });
            await refresh();
          }}
        />
      )}
      {modal?.type === "roster" && (
        <RosterDialog
          item={modal.item}
          load={() => service.roster(modal.item.id, key)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "confirm" && (
        <Dialog title="Booking confirmed" onClose={() => setModal(null)}>
          <div className="kl-confirm">
            <CircleCheck size={48} />
            <h3>{modal.booking.title}</h3>
            <p>
              {formatDate(modal.booking.classDate)} · {modal.booking.startTime} KST
            </p>
            <p>Reference: #{modal.booking.id}</p>
          </div>
          <div className="kl-form-footer">
            <button className="kl-button secondary" onClick={() => addToCalendar(modal.booking)}>
              <CalendarDays size={17} /> Add to calendar
            </button>
            <button
              className="kl-button primary"
              onClick={() => {
                setModal(null);
                navigate("bookings");
              }}
            >
              My bookings
            </button>
          </div>
        </Dialog>
      )}
      {modal?.type === "cancel" && (
        <Dialog title="Cancel class?" onClose={() => setModal(null)}>
          <p className="kl-dialog-copy">
            Cancel {modal.item.title}? It will disappear from the student schedule. Existing roster
            records are retained; notify enrolled students separately.
          </p>
          <div className="kl-form-footer">
            <button className="kl-button secondary" onClick={() => setModal(null)}>
              Keep class
            </button>
            <button
              className="kl-button danger"
              disabled={busy !== null}
              onClick={() => void changeStatus(modal.item, "cancelled")}
            >
              Cancel class
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
function Stat({
  icon,
  title,
  value,
  tone,
}: {
  icon: ReactNode;
  title: string;
  value: string | number;
  tone: string;
}) {
  return (
    <div className="kl-stat">
      <div className={`kl-stat-icon ${tone}`}>{icon}</div>
      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
function Progress({ item }: { item: ClassItem }) {
  return (
    <div
      className="kl-progress"
      role="progressbar"
      aria-label="Seats filled"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentage(item)}
    >
      <div
        style={{ width: percentage(item) + "%" }}
        className={item.remainingSeats === 0 ? "filled" : ""}
      />
    </div>
  );
}
function ClassCard({ item, onRegister }: { item: ClassItem; onRegister: () => void }) {
  return (
    <article className="kl-class-card">
      <div className={`kl-card-top ${levelTone(item.level)}`}>
        <div className="kl-course-icon">
          <BookOpenText size={25} />
        </div>
        <span className="kl-level">{item.level}</span>
        <span className="kl-card-symbol" aria-hidden="true">
          한
        </span>
      </div>
      <div className="kl-card-body">
        <div className="kl-card-status">
          <span
            className={`kl-dot ${item.remainingSeats === 0 ? "full" : item.remainingSeats <= 3 ? "limited" : ""}`}
          />
          {item.remainingSeats === 0
            ? "Class full"
            : item.remainingSeats <= 3
              ? "Few seats left"
              : "Open for booking"}
        </div>
        <h3>{item.title}</h3>
        <p className="kl-description">{item.description || "Korean language class."}</p>
        <div className="kl-class-date">
          <CalendarDays size={17} />
          {formatDate(item.classDate)}
          <span />
          <Clock3 size={17} />
          {item.startTime} KST
        </div>
        <div className="kl-capacity">
          <span>
            <UsersRound size={16} /> Seats available
          </span>
          <strong>
            {item.remainingSeats}/{item.capacity}
          </strong>
        </div>
        <Progress item={item} />
        <button
          className="kl-button primary"
          disabled={!item.remainingSeats || !isUpcoming(item)}
          onClick={onRegister}
        >
          {item.remainingSeats ? "Reserve a seat" : "Class full"}
          <ArrowRight size={18} />
        </button>
      </div>
    </article>
  );
}
function Empty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="kl-empty">
      <List size={34} />
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
function Dialog({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    const current = ref.current;
    return () => {
      current?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`kl-dialog ${wide ? "wide" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
    >
      <div className="kl-dialog-head">
        <h2 id="dialog-title">{title}</h2>
        <button className="kl-icon" aria-label="Close dialog" onClick={onClose}>
          <X size={21} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function FormError({ message }: { message: string }) {
  return message ? (
    <p className="kl-form-error" role="alert">
      {message}
    </p>
  ) : null;
}
function ClassDialog({
  item,
  onClose,
  onSubmit,
}: {
  item?: ClassItem;
  onClose: () => void;
  onSubmit: (data: ClassInput) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    const payload = {
      title: String(fields.get("title")).trim(),
      description: String(fields.get("description")).trim(),
      level: String(fields.get("level")),
      classDate: String(fields.get("classDate")),
      startTime: String(fields.get("startTime")),
      capacity: Number(fields.get("capacity")),
      status: String(fields.get("status")) as ClassInput["status"],
    };
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={item ? "Edit class" : "Create new class"} onClose={onClose}>
      <form className="kl-form" onSubmit={submit}>
        <label>
          Class title
          <input
            name="title"
            required
            minLength={3}
            maxLength={100}
            defaultValue={item?.title}
            placeholder="Everyday Korean Conversation"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            rows={3}
            maxLength={1000}
            defaultValue={item?.description}
            placeholder="What will students learn?"
          />
        </label>
        <div className="kl-form-grid">
          <label>
            Level
            <select name="level" aria-label="Level" defaultValue={item?.level || "Beginner"}>
              {[...new Set([...levels, ...(item ? [item.level] : [])])].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Capacity
            <input
              name="capacity"
              type="number"
              min={Math.max(1, item?.registrationCount || 0)}
              max={100}
              required
              defaultValue={item?.capacity || 12}
            />
          </label>
          <label>
            Class date
            <input
              name="classDate"
              type="date"
              required
              defaultValue={item?.classDate || demoDate(1)}
            />
          </label>
          <label>
            Start time (KST)
            <input
              name="startTime"
              type="time"
              required
              defaultValue={item?.startTime || "10:00"}
            />
          </label>
        </div>
        <label>
          Status
          <select name="status" aria-label="Status" defaultValue={item?.status || "draft"}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            {item && <option value="cancelled">Cancelled</option>}
          </select>
        </label>
        <FormError message={error} />
        <div className="kl-form-footer">
          <button type="button" className="kl-button secondary" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="kl-button primary" disabled={busy}>
            {busy ? "Saving…" : item ? "Save changes" : "Create class"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function RegistrationDialog({
  item,
  demo,
  onClose,
  onSubmit,
}: {
  item: ClassItem;
  demo: boolean;
  onClose: () => void;
  onSubmit: (name: string, email: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    try {
      await onSubmit(String(fields.get("name")), String(fields.get("email")));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title="Reserve your seat" onClose={onClose}>
      <div className="kl-registration-summary">
        <strong>{item.title}</strong>
        <p>
          {formatDate(item.classDate)} · {item.startTime} KST · {item.remainingSeats} seats left
        </p>
      </div>
      <form className="kl-form" onSubmit={submit}>
        <label>
          Full name
          <input
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
            placeholder="Minji Kim"
          />
        </label>
        <label>
          Email address
          <input
            name="email"
            autoComplete="email"
            type="email"
            maxLength={254}
            required
            placeholder="minji@example.com"
          />
        </label>
        <p className="kl-footnote">
          {demo
            ? "Use fictional information in this local demo."
            : "Your name and email are used for class registration and are visible to the teacher."}
        </p>
        <FormError message={error} />
        <div className="kl-form-footer">
          <button type="button" className="kl-button secondary" onClick={onClose}>
            Close
          </button>
          <button
            className="kl-button primary"
            disabled={busy || !item.remainingSeats || !isUpcoming(item)}
            type="submit"
          >
            <Check size={17} />
            {busy ? "Reserving…" : "Confirm registration"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function AccessDialog({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (key: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Dialog title="Teacher access" onClose={onClose}>
      <form
        className="kl-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setBusy(true);
          setError("");
          try {
            await onSubmit(String(form.get("key")));
          } catch (err) {
            setError(errorText(err));
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="kl-dialog-copy">
          Enter the teacher access key configured by your administrator.
        </p>
        <label>
          Access key
          <input name="key" type="password" required autoComplete="current-password" />
        </label>
        <FormError message={error} />
        <div className="kl-form-footer">
          <button className="kl-button primary" disabled={busy}>
            <LockKeyhole size={16} />
            {busy ? "Checking…" : "Unlock workspace"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function RosterDialog({
  item,
  load,
  onClose,
}: {
  item: ClassItem;
  load: () => Promise<Registration[]>;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadRef = useRef(load);
  useEffect(() => {
    let active = true;
    void loadRef
      .current()
      .then((result) => {
        if (active) setRows(result);
      })
      .catch((err) => {
        if (active) setError(errorText(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <Dialog wide title="Class roster" onClose={onClose}>
      <div className="kl-registration-summary">
        <strong>{item.title}</strong>
        <p>
          {rows.length} / {item.capacity} registered
        </p>
      </div>
      {loading ? (
        <p role="status">Loading roster…</p>
      ) : error ? (
        <FormError message={error} />
      ) : rows.length ? (
        <div className="kl-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.studentName}</td>
                  <td>{row.studentEmail}</td>
                  <td>{row.createdAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="No registrations" description="New student registrations will appear here." />
      )}
      <div className="kl-form-footer">
        <button className="kl-button secondary" onClick={onClose}>
          Close
        </button>
        <button
          className="kl-button primary"
          disabled={loading || Boolean(error) || !rows.length}
          onClick={() => exportRoster(item.title, rows)}
        >
          <ArrowDownToLine size={17} /> Export CSV
        </button>
      </div>
    </Dialog>
  );
}
function Schedule({
  classes,
  teacher,
  onSelect,
}: {
  classes: ClassItem[];
  teacher: boolean;
  onSelect: (item: ClassItem) => void;
}) {
  const [month, setMonth] = useState(() => koreaNow().slice(0, 7));
  const [selected, setSelected] = useState(() => koreaNow().slice(0, 10));
  const date = new Date(month + "-01T00:00:00Z");
  const year = date.getUTCFullYear(),
    m = date.getUTCMonth();
  const offset = (date.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, m + 1, 0)).getUTCDate();
  const shift = (delta: number) => {
    const next = new Date(Date.UTC(year, m + delta, 1)).toISOString().slice(0, 7);
    setMonth(next);
    setSelected(next + "-01");
  };
  return (
    <section className="kl-calendar-layout">
      <div className="kl-panel kl-calendar">
        <div className="kl-section-title">
          <h2>{formatDate(month + "-01", { month: "long", year: "numeric" })}</h2>
          <div className="kl-row-actions">
            <button className="kl-icon" aria-label="Previous month" onClick={() => shift(-1)}>
              <ChevronLeft />
            </button>
            <button className="kl-icon" aria-label="Next month" onClick={() => shift(1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="kl-week">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="kl-days">
          {Array.from({ length: offset }, (_, i) => (
            <span key={`space-${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const day = month + "-" + String(i + 1).padStart(2, "0");
            const count = classes.filter((item) => item.classDate === day).length;
            return (
              <button
                key={day}
                className={selected === day ? "selected" : ""}
                onClick={() => setSelected(day)}
                aria-label={`${day}, ${count} classes`}
                aria-pressed={selected === day}
              >
                <strong>{i + 1}</strong>
                {count > 0 && (
                  <span>
                    {count} class{count > 1 ? "es" : ""}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="kl-panel kl-day-list">
        <h2>{formatDate(selected)}</h2>
        {classes
          .filter((item) => item.classDate === selected)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
          .map((item) => (
            <button
              key={item.id}
              className="kl-day-item"
              onClick={() => onSelect(item)}
              disabled={!teacher && (!item.remainingSeats || !isUpcoming(item))}
            >
              <span>{item.startTime} KST</span>
              <strong>{item.title}</strong>
              <small>
                {item.level} · {item.remainingSeats} seats
              </small>
            </button>
          ))}
        {!classes.some((item) => item.classDate === selected) && (
          <p className="kl-footnote">No scheduled classes on this day.</p>
        )}
      </div>
    </section>
  );
}

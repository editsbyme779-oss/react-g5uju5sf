import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  Check,
  Mail,
  MapPin,
  Clock,
  ChevronDown,
  Layers,
  Code2,
  Sparkles,
  Globe,
  Twitter,
  Linkedin,
} from "lucide-react";

/* ----------------------------- design tokens ----------------------------- */
const C = {
  bg: "#030303",
  card: "#09090b",
  cardHover: "#0f0f13",
  border: "#1e1e24",
  borderHover: "#33333d",
  indigo: "#6366f1",
  indigoSoft: "rgba(99,102,241,0.14)",
  cyan: "#22d3ee",
  cyanSoft: "rgba(34,211,238,0.12)",
  text: "#f5f5f7",
  sub: "#9a9aa4",
  faint: "#5b5b66",
};

/* ------------------------------ hero canvas ------------------------------ */
/* Rotating wireframe icosahedron that tilts gently toward the pointer.
   This is the page's signature moment: a single geometric object standing
   in for "structure emerging from nothing" — the agency's whole pitch. */
function WireframeCanvas() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width, height, dpr;

    const t = (1 + Math.sqrt(5)) / 2;
    const verts = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.sqrt(x * x + y * y + z * z);
      return [x / len, y / len, z / len];
    });

    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const [ax, ay, az] = verts[i];
        const [bx, by, bz] = verts[j];
        const d = Math.hypot(ax - bx, ay - by, az - bz);
        if (d < 1.1) edges.push([i, j]);
      }
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      mouse.current.y = (e.clientY - rect.top - rect.height / 2) / rect.height;
    };
    window.addEventListener("mousemove", onMove);

    let angle = 0;
    let tiltX = 0, tiltY = 0;

    const rotate = ([x, y, z], ax, ay) => {
      let cosA = Math.cos(ax), sinA = Math.sin(ax);
      let y1 = y * cosA - z * sinA;
      let z1 = y * sinA + z * cosA;
      let cosB = Math.cos(ay), sinB = Math.sin(ay);
      let x2 = x * cosB + z1 * sinB;
      let z2 = -x * sinB + z1 * cosB;
      return [x2, y1, z2];
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      angle += 0.0022;
      tiltX += (mouse.current.y * 0.6 - tiltX) * 0.04;
      tiltY += (mouse.current.x * 0.6 - tiltY) * 0.04;

      const scale = Math.min(width, height) * 0.34;
      const cx = width / 2;
      const cy = height / 2;

      const projected = verts.map((v) => {
        let p = rotate(v, angle * 0.6 + tiltX, angle + tiltY);
        const perspective = 2.6 / (2.6 + p[2]);
        return {
          x: cx + p[0] * scale * perspective,
          y: cy + p[1] * scale * perspective,
          z: p[2],
        };
      });

      edges.forEach(([i, j]) => {
        const a = projected[i];
        const b = projected[j];
        const depth = (a.z + b.z) / 2;
        const alpha = 0.15 + (depth + 1) * 0.28;
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, `rgba(99,102,241,${alpha})`);
        grad.addColorStop(1, `rgba(34,211,238,${alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });

      projected.forEach((p) => {
        const r = 1.6 + (p.z + 1) * 1.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245,245,247,${0.35 + (p.z + 1) * 0.25})`;
        ctx.fill();
      });

      raf.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
}

/* -------------------------------- helpers -------------------------------- */
function Glow({ style }) {
  return (
    <div
      style={{
        position: "absolute",
        borderRadius: "9999px",
        filter: "blur(110px)",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
}

/* Image with graceful fallback: if the network image fails or is blocked,
   swap to a glowing gradient + minimalist tech-mark SVG so the container
   never renders empty. */
function VisualCard({ src, alt }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-xl border border-zinc-800" style={{ width: "100%", height: "100%" }}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          loading="lazy"
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            background: "linear-gradient(135deg, #18181b 0%, #030303 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="52" height="52" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="20" stroke={C.indigo} strokeWidth="1.2" opacity="0.5" />
            <path d="M14 27l6-8 5 6 4-5 5 7" stroke={C.cyan} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="14" cy="27" r="1.8" fill={C.cyan} />
            <circle cx="20" cy="19" r="1.8" fill={C.indigo} />
            <circle cx="25" cy="25" r="1.8" fill={C.cyan} />
            <circle cx="29" cy="20" r="1.8" fill={C.indigo} />
            <circle cx="34" cy="27" r="1.8" fill={C.cyan} />
          </svg>
        </div>
      )}
      {/* dark overlay for legible white text sitting on top */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(3,3,3,0.94) 0%, rgba(3,3,3,0.35) 55%, rgba(3,3,3,0.05) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        color: C.indigo,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        marginBottom: 16,
      }}
    >
      <span style={{ width: 16, height: 1, background: C.indigo }} />
      {children}
    </div>
  );
}

/* --------------------------------- navbar --------------------------------- */
function Navbar({ onBook }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Services", href: "#services" },
    { label: "Case Studies", href: "#work" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(14px)",
        background: scrolled ? "rgba(3,3,3,0.85)" : "rgba(3,3,3,0.4)",
        borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`,
        transition: "all 0.3s ease",
      }}
    >
      <div className="mx-auto flex items-center justify-between" style={{ maxWidth: 1240, padding: "18px 24px" }}>
        <a href="#top" style={{ fontWeight: 700, fontSize: 15, letterSpacing: "0.12em", color: C.text }}>
          SLATE <span style={{ color: C.indigo }}>&amp;</span> PIXEL
        </a>

        <nav className="hidden md:flex" style={{ gap: 36 }}>
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              style={{ fontSize: 14, color: C.sub, textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.text)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.sub)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <button
          onClick={onBook}
          className="hidden md:inline-flex"
          style={{
            alignItems: "center",
            gap: 8,
            background: C.indigo,
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            padding: "10px 18px",
            borderRadius: 999,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 0 0 rgba(99,102,241,0)",
            transition: "box-shadow 0.25s, transform 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 0 24px rgba(99,102,241,0.55)";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 0 0 rgba(99,102,241,0)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Book a Consultation
        </button>

        <button className="md:hidden" onClick={() => setOpen((o) => !o)} style={{ color: C.text, background: "none", border: "none" }}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden" style={{ borderTop: `1px solid ${C.border}`, background: C.bg, padding: "16px 24px" }}>
          <div className="flex flex-col" style={{ gap: 16 }}>
            {links.map((l) => (
              <a key={l.label} href={l.href} onClick={() => setOpen(false)} style={{ color: C.sub, fontSize: 15, textDecoration: "none" }}>
                {l.label}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                onBook();
              }}
              style={{ background: C.indigo, color: "#fff", padding: "12px", borderRadius: 999, border: "none", fontWeight: 600 }}
            >
              Book a Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------------------------- hero ---------------------------------- */
function Hero({ onBook }) {
  return (
    <section id="top" style={{ position: "relative", overflow: "hidden", padding: "0 24px" }}>
      <Glow style={{ top: -120, left: "10%", width: 420, height: 420, background: C.indigo, opacity: 0.16 }} />
      <Glow style={{ top: 40, right: "5%", width: 360, height: 360, background: C.cyan, opacity: 0.1 }} />

      <div className="mx-auto grid md:grid-cols-2 items-center" style={{ maxWidth: 1240, minHeight: "88vh", gap: 40, paddingTop: 40 }}>
        <div style={{ position: "relative", zIndex: 2 }}>
          <SectionLabel>Slate &amp; Pixel — Digital Product Studio</SectionLabel>
          <h1
            style={{
              fontSize: "clamp(38px, 5.2vw, 68px)",
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              fontWeight: 700,
              color: C.text,
              marginBottom: 22,
            }}
          >
            We build high-converting digital products that drive growth.
          </h1>
          <p style={{ fontSize: 18, color: C.sub, maxWidth: 480, lineHeight: 1.6, marginBottom: 34 }}>
            Premium web development and strategic landing pages designed by Slate &amp; Pixel to turn traffic into paying customers.
          </p>

          <div className="flex flex-wrap" style={{ gap: 14 }}>
            <button
              onClick={onBook}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: C.indigo,
                color: "#fff",
                fontWeight: 600,
                fontSize: 15,
                padding: "14px 24px",
                borderRadius: 999,
                border: "none",
                cursor: "pointer",
                boxShadow: "0 0 30px rgba(99,102,241,0.35)",
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 0 44px rgba(99,102,241,0.55)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 0 30px rgba(99,102,241,0.35)";
              }}
            >
              Get a Free Estimate <ArrowRight size={17} />
            </button>
            <a
              href="#work"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                color: C.text,
                fontWeight: 600,
                fontSize: 15,
                padding: "14px 24px",
                borderRadius: 999,
                border: `1px solid ${C.border}`,
                textDecoration: "none",
                transition: "border-color 0.2s, background 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = C.cyan;
                e.currentTarget.style.background = C.cyanSoft;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = C.border;
                e.currentTarget.style.background = "transparent";
              }}
            >
              View Work
            </a>
          </div>
        </div>

        <div style={{ position: "relative", height: 440 }}>
          <WireframeCanvas />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- services -------------------------------- */
function ServicesGrid() {
  const cards = [
    {
      title: "High-Conversion Landing Pages",
      desc: "Single-purpose pages engineered around one action, tested until the numbers move.",
      img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
      span: "md:col-span-3 md:row-span-2",
      tall: true,
    },
    {
      title: "Full-Stack Web Applications",
      desc: "Product-grade apps: authentication, databases, dashboards, billing — built to scale.",
      img: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=80",
      span: "md:col-span-3",
    },
    {
      title: "Premium UI/UX Redesigns",
      desc: "Interfaces rebuilt from research outward — clarity first, decoration second.",
      img: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80",
      span: "md:col-span-3",
    },
    {
      title: "SEO &amp; Performance",
      desc: "Sub-second load times and technical SEO so the work you did to get traffic isn't wasted.",
      icon: <Sparkles size={20} color={C.cyan} />,
      span: "md:col-span-2",
    },
    {
      title: "Ongoing Support",
      desc: "A direct line to the team that built it — fixes, updates, and iteration after launch.",
      icon: <Layers size={20} color={C.cyan} />,
      span: "md:col-span-2",
    },
    {
      title: "Custom Integrations",
      desc: "CRMs, payment rails, analytics stacks — wired in cleanly, documented properly.",
      icon: <Code2 size={20} color={C.cyan} />,
      span: "md:col-span-2",
    },
  ];

  return (
    <section id="services" style={{ padding: "120px 24px", position: "relative" }}>
      <div className="mx-auto" style={{ maxWidth: 1240 }}>
        <SectionLabel>What we do</SectionLabel>
        <h2 style={{ fontSize: "clamp(28px, 3.4vw, 42px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 56, maxWidth: 640 }}>
          Every engagement is built around one outcome: more customers.
        </h2>

        <div className="grid md:grid-cols-6" style={{ gap: 18 }}>
          {cards.map((c) =>
            c.img ? (
              // Image-backed card: full-bleed photo, dark overlay, text pinned to the bottom.
              <div
                key={c.title}
                className={c.span}
                style={{
                  position: "relative",
                  borderRadius: 20,
                  overflow: "hidden",
                  border: `1px solid ${C.border}`,
                  minHeight: c.tall ? 420 : 240,
                  transition: "transform 0.3s ease, border-color 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = C.indigo;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = C.border;
                }}
              >
                <VisualCard src={c.img} alt={c.title} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 26, zIndex: 1 }}>
                  <h3 style={{ fontSize: 19, fontWeight: 600, color: "#fff", marginBottom: 8 }}>{c.title}</h3>
                  <p style={{ fontSize: 14.5, color: "rgba(245,245,247,0.82)", lineHeight: 1.55, maxWidth: 340 }}>{c.desc}</p>
                </div>
              </div>
            ) : (
              // Text-only card: icon, title, description on a quiet glass background.
              <div
                key={c.title}
                className={c.span}
                style={{
                  background: "rgba(24,24,27,0.4)",
                  backdropFilter: "blur(10px)",
                  border: `1px solid ${C.border}`,
                  borderRadius: 20,
                  padding: 26,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  minHeight: 200,
                  transition: "transform 0.3s ease, border-color 0.3s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = C.indigo;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = C.border;
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, background: C.cyanSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  {c.icon}
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 600, color: C.text, marginBottom: 8 }} dangerouslySetInnerHTML={{ __html: c.title }} />
                <p style={{ fontSize: 14.5, color: C.sub, lineHeight: 1.55 }}>{c.desc}</p>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- case studies -------------------------------- */
function CaseStudies() {
  const projects = [
    {
      name: "Luxury Real Estate Valuation Engine",
      tag: "Full-Stack Web App",
      metric: "+3.1x qualified leads",
      img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "MedSpa High-Conversion Booking Engine",
      tag: "Landing Page + Booking Flow",
      metric: "62% booking completion",
      img: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <section id="work" style={{ padding: "120px 24px" }}>
      <div className="mx-auto" style={{ maxWidth: 1240 }}>
        <SectionLabel>Case studies</SectionLabel>
        <h2 style={{ fontSize: "clamp(28px, 3.4vw, 42px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 56, maxWidth: 640 }}>
          Recent work, and what it did for the business.
        </h2>

        <div className="grid md:grid-cols-2" style={{ gap: 22 }}>
          {projects.map((p) => (
            <div
              key={p.name}
              style={{
                border: `1px solid ${C.border}`,
                borderRadius: 20,
                overflow: "hidden",
                background: C.card,
                transition: "border-color 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = C.borderHover)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.border)}
            >
              <div style={{ height: 280, position: "relative" }}>
                <VisualCard src={p.img} alt={p.name} />
              </div>
              <div style={{ padding: 26, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <div style={{ fontSize: 12, letterSpacing: "0.1em", textTransform: "uppercase", color: C.cyan, marginBottom: 8 }}>{p.tag}</div>
                  <h3 style={{ fontSize: 20, fontWeight: 600, color: C.text, marginBottom: 6 }}>{p.name}</h3>
                  <p style={{ fontSize: 14, color: C.sub }}>{p.metric}</p>
                </div>
                <ArrowUpRight size={20} color={C.faint} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- process -------------------------------- */
function Process() {
  const [active, setActive] = useState(0);
  const steps = [
    { title: "Discovery", desc: "We map the business, the customer, and the single metric this project needs to move." },
    { title: "Premium Prototyping", desc: "High-fidelity screens you can react to before a line of production code is written." },
    { title: "Development", desc: "Built in React with clean, documented, maintainable code — no shortcuts you'll pay for later." },
    { title: "Launch & Optimization", desc: "We ship, then watch the data and tune the page against real user behavior." },
  ];

  return (
    <section id="process" style={{ padding: "120px 24px" }}>
      <div className="mx-auto" style={{ maxWidth: 1240 }}>
        <SectionLabel>Our framework</SectionLabel>
        <h2 style={{ fontSize: "clamp(28px, 3.4vw, 42px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 56, maxWidth: 640 }}>
          Four stages. One line of accountability from start to launch.
        </h2>

        <div className="grid md:grid-cols-4" style={{ gap: 4 }}>
          {steps.map((s, i) => (
            <button
              key={s.title}
              onClick={() => setActive(i)}
              style={{
                textAlign: "left",
                background: active === i ? "rgba(99,102,241,0.08)" : "transparent",
                border: "none",
                borderTop: `2px solid ${active === i ? C.indigo : C.border}`,
                padding: "22px 18px 22px 0",
                cursor: "pointer",
                transition: "background 0.25s, border-color 0.25s",
              }}
            >
              <div style={{ fontSize: 13, color: active === i ? C.indigo : C.faint, fontWeight: 700, marginBottom: 14 }}>
                0{i + 1}
              </div>
              <div style={{ fontSize: 17, fontWeight: 600, color: C.text, marginBottom: 10 }}>{s.title}</div>
              <p style={{ fontSize: 14, color: C.sub, lineHeight: 1.55, maxWidth: 240 }}>{s.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ booking wizard ------------------------------ */
function BookingWizard({ registerOpener }) {
  const sectionRef = useRef(null);
  const [step, setStep] = useState(1);
  const [service, setService] = useState(null);
  const [budget, setBudget] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    registerOpener(() => () => {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [registerOpener]);

  const services = ["Landing Page", "Web App", "Custom Redesign"];
  const budgets = ["$1k – $3k", "$3k – $5k", "$5k+"];

  const canContinue = (step === 1 && service) || (step === 2 && budget) || step === 3;

  const StepDot = ({ n }) => (
    <div className="flex items-center" style={{ gap: 8 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 700,
          background: step >= n ? C.indigo : "transparent",
          border: `1px solid ${step >= n ? C.indigo : C.border}`,
          color: step >= n ? "#fff" : C.faint,
          transition: "all 0.25s",
        }}
      >
        {step > n ? <Check size={14} /> : n}
      </div>
      {n < 3 && <div style={{ width: 40, height: 1, background: step > n ? C.indigo : C.border }} />}
    </div>
  );

  return (
    <section ref={sectionRef} style={{ padding: "120px 24px", position: "relative" }}>
      <Glow style={{ bottom: -80, left: "50%", transform: "translateX(-50%)", width: 500, height: 300, background: C.indigo, opacity: 0.12 }} />
      <div className="mx-auto" style={{ maxWidth: 720, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <SectionLabel>
            <span style={{ margin: "0 auto" }}>Start a project</span>
          </SectionLabel>
          <h2 style={{ fontSize: "clamp(26px, 3vw, 38px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text }}>
            Tell us what you're building.
          </h2>
        </div>

        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 24, padding: "40px 32px" }}>
          {!submitted ? (
            <>
              <div className="flex items-center justify-center" style={{ marginBottom: 36 }}>
                <StepDot n={1} />
                <StepDot n={2} />
                <StepDot n={3} />
              </div>

              {step === 1 && (
                <div>
                  <p style={{ fontSize: 14, color: C.sub, marginBottom: 18 }}>Which service fits best?</p>
                  <div className="grid" style={{ gap: 10 }}>
                    {services.map((s) => (
                      <button
                        key={s}
                        onClick={() => setService(s)}
                        style={{
                          textAlign: "left",
                          padding: "16px 18px",
                          borderRadius: 12,
                          border: `1px solid ${service === s ? C.indigo : C.border}`,
                          background: service === s ? C.indigoSoft : "transparent",
                          color: C.text,
                          fontSize: 15,
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          transition: "all 0.2s",
                        }}
                      >
                        {s}
                        {service === s && <Check size={16} color={C.indigo} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p style={{ fontSize: 14, color: C.sub, marginBottom: 18 }}>What's the budget range?</p>
                  <div className="grid" style={{ gap: 10 }}>
                    {budgets.map((b) => (
                      <button
                        key={b}
                        onClick={() => setBudget(b)}
                        style={{
                          textAlign: "left",
                          padding: "16px 18px",
                          borderRadius: 12,
                          border: `1px solid ${budget === b ? C.indigo : C.border}`,
                          background: budget === b ? C.indigoSoft : "transparent",
                          color: C.text,
                          fontSize: 15,
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          transition: "all 0.2s",
                        }}
                      >
                        {b}
                        {budget === b && <Check size={16} color={C.indigo} />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid" style={{ gap: 14 }}>
                  <input
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={inputStyle}
                  />
                  <input
                    placeholder="Business email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    style={inputStyle}
                  />
                  <textarea
                    placeholder="Tell us about the project"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                </div>
              )}

              <div className="flex items-center justify-between" style={{ marginTop: 32 }}>
                <button
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  style={{
                    fontSize: 14,
                    color: step === 1 ? "transparent" : C.sub,
                    background: "none",
                    border: "none",
                    cursor: step === 1 ? "default" : "pointer",
                    pointerEvents: step === 1 ? "none" : "auto",
                  }}
                >
                  ← Back
                </button>
                <button
                  disabled={!canContinue || (step === 3 && (!form.name || !form.email))}
                  onClick={() => {
                    if (step < 3) setStep((s) => s + 1);
                    else setSubmitted(true);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 22px",
                    borderRadius: 999,
                    border: "none",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                    background: canContinue && !(step === 3 && (!form.name || !form.email)) ? C.indigo : C.border,
                    color: canContinue && !(step === 3 && (!form.name || !form.email)) ? "#fff" : C.faint,
                    transition: "background 0.2s",
                  }}
                >
                  {step < 3 ? "Continue" : "Submit request"} <ArrowRight size={15} />
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: C.indigoSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <Check size={24} color={C.indigo} />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 600, color: C.text, marginBottom: 8 }}>Request received</h3>
              <p style={{ fontSize: 14, color: C.sub }}>We'll reply within 12 hours with next steps for your {service?.toLowerCase()}.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const inputStyle = {
  width: "100%",
  background: "#0c0c10",
  border: `1px solid ${C.border}`,
  borderRadius: 12,
  padding: "14px 16px",
  color: C.text,
  fontSize: 14,
  outline: "none",
  fontFamily: "inherit",
};

/* --------------------------------- contact --------------------------------- */
function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" style={{ padding: "120px 24px" }}>
      <div className="mx-auto grid md:grid-cols-2" style={{ maxWidth: 1240, gap: 60 }}>
        <div>
          <SectionLabel>Get in touch</SectionLabel>
          <h2 style={{ fontSize: "clamp(28px, 3.4vw, 40px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 30 }}>
            Have a project in mind? Let's talk.
          </h2>

          <div className="grid" style={{ gap: 20 }}>
            {[
              { icon: <Mail size={17} color={C.indigo} />, label: "Email", value: "hello@slateandpixel.com" },
              { icon: <MapPin size={17} color={C.indigo} />, label: "Location", value: "New York, NY / Remote" },
              { icon: <Clock size={17} color={C.indigo} />, label: "Response window", value: "Under 12 hours" },
            ].map((item) => (
              <div key={item.label} className="flex items-center" style={{ gap: 14 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: C.indigoSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: C.faint, textTransform: "uppercase", letterSpacing: "0.08em" }}>{item.label}</div>
                  <div style={{ fontSize: 15, color: C.text }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: 30 }}>
          {sent ? (
            <div style={{ textAlign: "center", padding: "30px 0" }}>
              <Check size={28} color={C.cyan} style={{ marginBottom: 12 }} />
              <p style={{ color: C.text, fontSize: 15 }}>Message sent. We'll be in touch shortly.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="grid"
              style={{ gap: 14 }}
            >
              <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={inputStyle} />
              <textarea required rows={4} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} />
              <button
                type="submit"
                style={{ background: C.indigo, color: "#fff", border: "none", borderRadius: 12, padding: "13px", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
              >
                Send message
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- faq ---------------------------------- */
function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);
  const items = [
    { q: "How long does a typical project take?", a: "Landing pages usually ship in 2–3 weeks. Full web applications run 6–10 weeks depending on scope, and we agree on a firm timeline before any work starts." },
    { q: "Do you handle hosting and support after launch?", a: "Yes. Every project includes deployment, and we offer ongoing support plans for updates, monitoring, and fixes so you're never left maintaining it alone." },
    { q: "What do your pricing packages look like?", a: "Landing pages start around $1.5k, full web apps typically range $3k–$10k+ depending on complexity. We give you a fixed quote after the discovery call — no hourly surprises." },
  ];

  return (
    <section style={{ padding: "120px 24px" }}>
      <div className="mx-auto" style={{ maxWidth: 780 }}>
        <SectionLabel>Questions</SectionLabel>
        <h2 style={{ fontSize: "clamp(28px, 3.4vw, 40px)", fontWeight: 700, letterSpacing: "-0.02em", color: C.text, marginBottom: 44 }}>
          Common questions, answered.
        </h2>

        <div className="grid" style={{ gap: 10 }}>
          {items.map((item, i) => {
            const isOpen = openIdx === i;
            return (
              <div key={item.q} style={{ border: `1px solid ${C.border}`, borderRadius: 14, overflow: "hidden", background: C.card }}>
                <button
                  onClick={() => setOpenIdx(isOpen ? -1 : i)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "20px 22px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ fontSize: 15.5, fontWeight: 600, color: C.text }}>{item.q}</span>
                  <ChevronDown
                    size={18}
                    color={C.sub}
                    style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.25s", flexShrink: 0, marginLeft: 12 }}
                  />
                </button>
                <div
                  style={{
                    maxHeight: isOpen ? 200 : 0,
                    overflow: "hidden",
                    transition: "max-height 0.3s ease",
                  }}
                >
                  <p style={{ padding: "0 22px 20px", fontSize: 14.5, color: C.sub, lineHeight: 1.6 }}>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- footer --------------------------------- */
function Footer() {
  return (
    <footer style={{ borderTop: `1px solid ${C.border}`, padding: "40px 24px" }}>
      <div className="mx-auto flex flex-col md:flex-row items-center justify-between" style={{ maxWidth: 1240, gap: 16 }}>
        <p style={{ fontSize: 13, color: C.faint }}>© 2026 Slate &amp; Pixel. All rights reserved.</p>
        <div className="flex items-center" style={{ gap: 16 }}>
          {[].map((Icon, i) => (
            <a
              key={i}
              href="#"
              style={{ width: 34, height: 34, borderRadius: "50%", border: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: C.sub, transition: "all 0.2s" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = C.indigo;
                e.currentTarget.style.color = C.text;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = C.border;
                e.currentTarget.style.color = C.sub;
              }}
            >
              <Icon size={15} />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

/* ---------------------------------- app ---------------------------------- */
export default function App() {
  const openerRef = useRef(() => {});
  const registerOpener = (fn) => (openerRef.current = fn());

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif", minHeight: "100vh" }}>
      <Navbar onBook={() => openerRef.current && openerRef.current()} />
      <Hero onBook={() => openerRef.current && openerRef.current()} />
      <ServicesGrid />
      <CaseStudies />
      <Process />
      <BookingWizard registerOpener={registerOpener} />
      <Contact />
      <FAQ />
      <Footer />
    </div>
  );
}
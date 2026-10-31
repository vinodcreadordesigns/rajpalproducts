import { useState, useRef, useEffect, useId } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  MessageCircle,
  MapPin,
  Mail,
  Phone,
  Clock,
  ChevronDown,
  Send,
  Navigation,
  CheckCircle2,
} from "lucide-react";

/* ---------- Fonts (index.html me Google Fonts <link> add karna zaroori hai) ---------- */
const DISPLAY = { fontFamily: "'Cormorant Garamond', serif" };
const BODY = { fontFamily: "'Outfit', sans-serif" };

/* ---------- Business details (edit here) ---------- */
const SITE_URL = "https://www.rajpalproduct.in"; // <- apni asli website URL daalo (no trailing slash)
const CONTACT_PATH = "/contact"; // <- contact page ka path
const BUSINESS_NAME = "Rajpal Products";
const WHATSAPP_NUMBER = "919930670044";
const WHATSAPP_DISPLAY = "+91 99306 70044";
const EMAIL = "rajpalproduct@gmail.com";
const EMAIL_2 = "info@rajpalproduct.in";
const ADDRESS_LINES = [
  "Shop No. 2, Vastu Matunga Co-operative Housing Society,",
  "Laxmi Narayan Lane, Matunga C. Railway,",
  "Mumbai – 400 019",
];
const MAPS_LINK =
  "https://www.google.com/maps/search/?api=1&query=Rajpal+Products+Matunga+Mumbai";
const GEO = { latitude: 19.029069, longitude: 72.8520115 };
const SOCIAL_LINKS = [
  "https://www.instagram.com/rajpalincense81",
  "https://twitter.com/rajpalproducts",
  "https://facebook.com/rajpalproducts",
];

const PAGE_TITLE =
  "Contact Rajpal Products | Matunga, Mumbai – Bulk & Wholesale Inquiries";
const PAGE_DESC =
  "Contact Rajpal Products in Matunga, Mumbai. Call or WhatsApp +91 99306 70044 for product inquiries, bulk & wholesale orders, dealership and delivery support. Open Mon–Sat, 9 AM–7 PM.";

const SUBJECTS = [
  "Product Inquiry",
  "Bulk Order",
  "Dealership Request",
  "Order / Delivery Support",
  "Return & Exchange",
  "General Support",
];

const initialForm = {
  name: "",
  phone: "",
  email: "",
  company: "",
  subject: "",
  message: "",
};

const inputBase = `
  w-full rounded-2xl border bg-white px-5 py-4
  text-sm text-[#3a0d0d] placeholder:text-[#7a1020]/40
  outline-none transition-all duration-300
  focus:border-[#7a1020] focus:shadow-[0_0_0_4px_rgba(122,16,32,0.08)]
`;

/* ---------- Structured data (JSON-LD) for Google rich results / Local SEO ---------- */
const buildJsonLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${SITE_URL}${CONTACT_PATH}#webpage`,
      url: `${SITE_URL}${CONTACT_PATH}`,
      name: `Contact ${BUSINESS_NAME} – Matunga, Mumbai`,
      description: `Contact ${BUSINESS_NAME} in Matunga, Mumbai for product inquiries, bulk and wholesale orders, dealership requests and customer support.`,
      inLanguage: "en-IN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
      mainEntity: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "Store",
      "@id": `${SITE_URL}/#business`,
      name: BUSINESS_NAME,
      url: SITE_URL,
      telephone: `+${WHATSAPP_NUMBER}`,
      email: EMAIL_2,
      priceRange: "₹₹",
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "Shop No. 2, Vastu Matunga Co-operative Housing Society, Laxmi Narayan Lane, Matunga C. Railway",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "400019",
        addressCountry: "IN",
      },
      geo: { "@type": "GeoCoordinates", ...GEO },
      hasMap: MAPS_LINK,
      areaServed: [
        { "@type": "City", name: "Mumbai" },
        { "@type": "Country", name: "India" },
      ],
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: "09:00",
          closes: "19:00",
        },
      ],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          telephone: `+${WHATSAPP_NUMBER}`,
          email: EMAIL_2,
          areaServed: ["IN", "Worldwide"],
          availableLanguage: ["English", "Hindi"],
        },
        {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: `+${WHATSAPP_NUMBER}`,
          email: EMAIL,
          areaServed: ["IN", "Worldwide"],
          availableLanguage: ["English", "Hindi"],
        },
      ],
      sameAs: SOCIAL_LINKS,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Contact Us",
          item: `${SITE_URL}${CONTACT_PATH}`,
        },
      ],
    },
  ],
});

// "<" escape karte hain taaki JSON-LD script tag kabhi break/inject na ho
const jsonLdString = () => JSON.stringify(buildJsonLd()).replace(/</g, "\\u003c");

/* ---------- Field wrapper (label is linked to input for accessibility) ---------- */
function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7a1020]"
      >
        {label}
        {required && (
          <span className="text-[#a01f34]" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Props:
 *  - as: heading tag for the main title. Contact page par "h1" do (page me sirf ek h1 hona chahiye),
 *        agar kisi aur page ke andar use ho raha hai to default "h2" rehne do.
 */
const ContactForm = ({ as: Heading = "h2" }) => {
  const uid = useId();
  const fid = (key) => `${uid}-${key}`;

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [openSubject, setOpenSubject] = useState(false);
  const [notice, setNotice] = useState("");
  const dropdownRef = useRef(null);

  /* close dropdown on outside click / Escape */
  useEffect(() => {
    const onDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenSubject(false);
      }
    };
    const onKey = (e) => e.key === "Escape" && setOpenSubject(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const update = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: "" }));
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Please enter your name.";

    const digits = form.phone.replace(/\D/g, "");
    const tenDigits = digits.length > 10 ? digits.slice(-10) : digits;
    if (!form.phone.trim()) er.phone = "Please enter your phone number.";
    else if (tenDigits.length !== 10)
      er.phone = "Enter a valid 10-digit mobile number.";

    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()))
      er.email = "Enter a valid email address.";

    if (!form.subject) er.subject = "Please select a subject.";
    if (!form.message.trim()) er.message = "Please write your message.";

    setErrors(er);

    // pehle galat field par focus le jao (accessibility + UX)
    const first = Object.keys(er)[0];
    if (first) document.getElementById(fid(first))?.focus();

    return Object.keys(er).length === 0;
  };

  const buildMessage = () =>
    [
      `*New Inquiry - ${BUSINESS_NAME}*`,
      "",
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.email.trim() && `Email: ${form.email.trim()}`,
      form.company.trim() && `Company: ${form.company.trim()}`,
      `Subject: ${form.subject}`,
      "",
      "Message:",
      form.message.trim(),
    ]
      .filter((line) => line !== false)
      .join("\n");

  const sendWhatsApp = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      buildMessage()
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setNotice("Opening WhatsApp with your inquiry. Please press Send there.");
  };

  const sendEmail = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const subject = `${form.subject} - ${form.name.trim()}`;
    const body = buildMessage().replace(/\*/g, "");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    setNotice("Opening your email app with the inquiry.");
  };

  const fieldProps = (key) => ({
    id: fid(key),
    name: key,
    "aria-invalid": errors[key] ? "true" : undefined,
    "aria-describedby": errors[key] ? `${fid(key)}-error` : undefined,
  });

  const details = [
    {
      icon: <MapPin size={20} aria-hidden="true" />,
      title: "Visit Us",
      content: (
        <address className="not-italic">
          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${BUSINESS_NAME} location in Google Maps`}
            className="hover:text-[#7a1020]"
          >
            {ADDRESS_LINES.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </a>
        </address>
      ),
    },
    {
      icon: <Phone size={20} aria-hidden="true" />,
      title: "Call / WhatsApp",
      content: (
        <a
          href={`tel:+${WHATSAPP_NUMBER}`}
          aria-label={`Call ${BUSINESS_NAME} on ${WHATSAPP_DISPLAY}`}
          className="hover:text-[#7a1020]"
        >
          {WHATSAPP_DISPLAY}
        </a>
      ),
    },
    {
      icon: <Mail size={20} aria-hidden="true" />,
      title: "Email",
      content: (
        <>
          {[EMAIL, EMAIL_2].map((mail) => (
            <a
              key={mail}
              href={`mailto:${mail}`}
              aria-label={`Email ${BUSINESS_NAME} at ${mail}`}
              className="block break-all hover:text-[#7a1020]"
            >
              {mail}
            </a>
          ))}
        </>
      ),
    },
    {
      icon: <Clock size={20} aria-hidden="true" />,
      title: "Working Hours",
      content: (
        <p>
          <time dateTime="Mo-Sa 09:00-19:00">Mon – Sat : 9 AM to 7 PM</time>
        </p>
      ),
    },
  ];

  const errorBorder = (key) => (errors[key] ? "border-red-400" : "border-[#7a1020]/15");

  return (
    <>
      {/* SEO: title, meta, canonical, social cards, JSON-LD */}
      <Helmet>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESC} />
        <link rel="canonical" href={`${SITE_URL}${CONTACT_PATH}`} />
        <meta name="robots" content="index, follow, max-image-preview:large" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={BUSINESS_NAME} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESC} />
        <meta property="og:url" content={`${SITE_URL}${CONTACT_PATH}`} />
        <meta property="og:image" content={`${SITE_URL}/og-contact.jpg`} />
        <meta property="og:locale" content="en_IN" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESC} />
        <meta name="twitter:image" content={`${SITE_URL}/og-contact.jpg`} />

        <script type="application/ld+json">{jsonLdString()}</script>
      </Helmet>

      <section
        id="contact"
        style={BODY}
        aria-labelledby={fid("heading")}
        className={`
          relative overflow-hidden
          rounded-[36px]
          border border-[#7a1020]/10
          bg-gradient-to-br
          from-[#fff8f5]
          via-[#f9ece7]
          to-[#f3dfd7]
          p-6 md:p-10 lg:p-14
          shadow-[0_20px_80px_rgba(122,16,32,0.10)]
          
        `}
      >
        {/* BACKGROUND GLOW (decorative) */}
        <div
          aria-hidden="true"
          className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-[#7a1020]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[#7a1020]/10 blur-3xl"
        />

        {/* PATTERN (decorative) */}
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 opacity-[0.04]
            bg-[radial-gradient(circle_at_center,_#7a1020_1px,_transparent_1px)]
            [background-size:28px_28px]
          "
        />

        {/* HEADER */}
        <header className="relative z-10 mb-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.5em] text-[#7a1020]">
            Contact Us
          </p>

          <Heading
            id={fid("heading")}
            className={`max-w-3xl text-4xl font-bold leading-tight text-[#3a0d0d] md:text-5xl lg:text-6xl`} style={DISPLAY}
          >
            Contact Rajpal Products in
            <span className="block bg-gradient-to-r from-[#7a1020] via-[#a01f34] to-[#5c0d18] bg-clip-text text-transparent">
              Matunga, Mumbai
            </span>
          </Heading>

          <p className="mt-5 max-w-2xl text-[16px] leading-8 text-[#7b4d4d]">
            Get in touch with Rajpal Products for fragrance products, bulk and
            wholesale orders, dealership requests and customer support. Visit our
            Matunga store in Mumbai, call us, or send an inquiry on WhatsApp or
            email.
          </p>

          <div
            aria-hidden="true"
            className="mt-6 h-[3px] w-40 rounded-full bg-gradient-to-r from-[#7a1020] via-[#a01f34] to-transparent"
          />
        </header>

        {/* MAIN GRID */}
        <div className="relative z-10 grid gap-12 lg:gap-20 lg:grid-cols-[0.8fr_1.2fr]">
          {/* LEFT: CONTACT DETAILS */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex flex-col"
          >
            <h2
              className={`text-3xl font-bold text-[#3a0d0d]`} style={DISPLAY}
            >
              Contact Details
            </h2>
            <p className="mt-2 text-[15px] leading-7 text-[#7b4d4d]">
              Reach us directly through any of the options below.
            </p>

            <ul className="mt-8 space-y-7">
              {details.map((item) => (
                <li key={item.title} className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center text-[#7a1020]">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#7a1020]">
                      {item.title}
                    </h3>
                    <div className="mt-1.5 text-[16px] leading-7 text-[#3a0d0d]">
                      {item.content}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Chat with Rajpal Products on WhatsApp"
              className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-[#0b6b5f] hover:underline"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Chat with us on WhatsApp
            </a>
          </motion.div>

          {/* RIGHT: FORM */}
          <motion.form
            noValidate
            onSubmit={sendWhatsApp}
            aria-labelledby={fid("form-heading")}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-7">
              <h2
                id={fid("form-heading")}
                className={`text-3xl font-bold text-[#3a0d0d]`} style={DISPLAY}
              >
                Send Your Inquiry
              </h2>
              <p className="mt-2 text-[15px] leading-7 text-[#7b4d4d]">
                Fill in the details and send your inquiry on WhatsApp or email.
                Fields marked * are required.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field id={fid("name")} label="Full Name" required error={errors.name}>
                <input
                  {...fieldProps("name")}
                  type="text"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                  className={`${inputBase} ${errorBorder("name")}`}
                />
              </Field>

              <Field id={fid("phone")} label="Phone Number" required error={errors.phone}>
                <input
                  {...fieldProps("phone")}
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  required
                  className={`${inputBase} ${errorBorder("phone")}`}
                />
              </Field>

              <Field id={fid("email")} label="Email Address" error={errors.email}>
                <input
                  {...fieldProps("email")}
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@example.com (optional)"
                  autoComplete="email"
                  className={`${inputBase} ${errorBorder("email")}`}
                />
              </Field>

              <Field id={fid("company")} label="Company Name">
                <input
                  id={fid("company")}
                  name="company"
                  type="text"
                  value={form.company}
                  onChange={update("company")}
                  placeholder="Optional"
                  autoComplete="organization"
                  className={`${inputBase} border-[#7a1020]/15`}
                />
              </Field>
            </div>

            {/* SUBJECT DROPDOWN */}
            <div className="mt-5" ref={dropdownRef}>
              <Field id={fid("subject")} label="Subject" required error={errors.subject}>
                <div className="relative">
                  <button
                    id={fid("subject")}
                    type="button"
                    onClick={() => setOpenSubject((o) => !o)}
                    aria-haspopup="listbox"
                    aria-expanded={openSubject}
                    aria-controls={fid("subject-list")}
                    aria-invalid={errors.subject ? "true" : undefined}
                    aria-describedby={errors.subject ? `${fid("subject")}-error` : undefined}
                    className={`flex w-full items-center justify-between rounded-2xl border bg-white px-5 py-4 text-sm outline-none transition-all duration-300 hover:border-[#7a1020] focus:border-[#7a1020] focus:shadow-[0_0_0_4px_rgba(122,16,32,0.08)] ${errorBorder("subject")}`}
                  >
                    <span
                      className={
                        form.subject ? "font-medium text-[#3a0d0d]" : "text-[#7a1020]/60"
                      }
                    >
                      {form.subject || "Select subject"}
                    </span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`text-[#7a1020] transition duration-300 ${
                        openSubject ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openSubject && (
                    <ul
                      id={fid("subject-list")}
                      role="listbox"
                      aria-label="Inquiry subject"
                      className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-2xl border border-[#7a1020]/10 bg-white shadow-[0_20px_40px_rgba(122,16,32,0.12)]"
                    >
                      {SUBJECTS.map((item) => (
                        <li key={item} role="presentation">
                          <button
                            type="button"
                            role="option"
                            aria-selected={form.subject === item}
                            onClick={() => {
                              setForm((f) => ({ ...f, subject: item }));
                              setErrors((er) => ({ ...er, subject: "" }));
                              setOpenSubject(false);
                            }}
                            className={`block w-full border-b border-[#7a1020]/5 px-5 py-3.5 text-left text-sm transition-colors duration-200 hover:bg-[#7a1020] hover:text-white focus:bg-[#7a1020] focus:text-white focus:outline-none ${
                              form.subject === item
                                ? "bg-[#7a1020]/5 font-semibold text-[#7a1020]"
                                : "text-[#3a0d0d]"
                            }`}
                          >
                            {item}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Field>
            </div>

            {/* MESSAGE */}
            <div className="mt-5">
              <Field id={fid("message")} label="Your Message" required error={errors.message}>
                <textarea
                  {...fieldProps("message")}
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                  placeholder="Tell us what you are looking for. For order issues, please include your order number."
                  required
                  className={`${inputBase} resize-none ${errorBorder("message")}`}
                />
              </Field>
            </div>

            {/* BUTTONS */}
            <div className="mt-7 flex flex-wrap gap-4">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="
                  flex items-center gap-3 rounded-full
                  bg-[#128C4A] px-8 py-4
                  text-sm font-semibold uppercase tracking-[0.14em] text-white
                  shadow-[0_12px_30px_rgba(37,211,102,0.25)]
                "
              >
                <MessageCircle size={18} aria-hidden="true" />
                Send on WhatsApp
              </motion.button>

              <motion.button
                type="button"
                onClick={sendEmail}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="
                  flex items-center gap-3 rounded-full
                  bg-gradient-to-r from-[#7a1020] via-[#65101b] to-[#3f060d]
                  px-8 py-4
                  text-sm font-semibold uppercase tracking-[0.14em] text-white
                  shadow-[0_12px_30px_rgba(122,16,32,0.25)]
                "
              >
                <Send size={18} aria-hidden="true" />
                Send via Email
              </motion.button>
            </div>

            <div role="status" aria-live="polite">
              {notice && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}
            </div>
          </motion.form>
        </div>

        {/* MAP: FULL WIDTH */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 mt-10 overflow-hidden rounded-[32px] border border-[#7a1020]/15 shadow-[0_15px_50px_rgba(122,16,32,0.12)]"
        >
          <h2 className="sr-only">Rajpal Products location map – Matunga, Mumbai</h2>
          <iframe
            title="Rajpal Products store location on Google Maps – Matunga, Mumbai 400019"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.787823736182!2d72.8520115!3d19.029069!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7cf9822821f45%3A0xe08971914c2d5d7f!2sRajpal%20Products!5e0!3m2!1sen!2sin!4v1778844132607!5m2!1sen!2sin"
            className="block h-[320px] w-full md:h-[440px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

          <a
            href={MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            title="Get directions to Rajpal Products, Matunga, Mumbai"
            className="
              absolute bottom-4 left-4 flex items-center gap-2
              rounded-full bg-white px-5 py-3
              text-xs font-semibold uppercase tracking-[0.15em] text-[#7a1020]
              shadow-xl transition-all duration-300 hover:bg-[#7a1020] hover:text-white
            "
          >
            <Navigation size={16} aria-hidden="true" />
            Get Directions
          </a>
        </motion.div>
      </section>
    </>
  );
};

export default ContactForm;
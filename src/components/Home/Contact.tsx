"use client";

import { useState, type FormEvent } from "react";
import { MotionConfig, motion, type Variants } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Headphones,
  HeartPulse,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import SectionHeading from "@/components/Shared/SectionHeading";
import { createSupportTicket } from "@/lib/actions/support.action";
import { notify } from "@/lib/toast";

// --------------------------------------------------
// Types & Data
// --------------------------------------------------

const empty = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

type Field = keyof typeof empty;

const topics = [
  "Appointments & Booking",
  "Payment & Refund",
  "Patient Account",
  "Doctor Registration",
  "Technical Support",
  "Other",
];

const support = [
  {
    icon: MessageCircle,
    title: "General inquiries",
    text: "Questions about CareSync and our healthcare services.",
  },
  {
    icon: Headphones,
    title: "Booking assistance",
    text: "Get help with appointments, specialists and accounts.",
  },
  {
    icon: ShieldCheck,
    title: "Secure support",
    text: "Your messages are accessible to authorized admins.",
  },
];

// --------------------------------------------------
// Animation Variants
// --------------------------------------------------

const ease = [0.22, 1, 0.36, 1] as const;

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease,
    },
  },
};

const formVariants: Variants = {
  hidden: {
    opacity: 0,
    x: 35,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease,
    },
  },
};

// --------------------------------------------------
// Validation
// --------------------------------------------------

function validate(v: typeof empty) {
  const e: Partial<Record<Field, string>> = {};

  if (!v.name.trim()) {
    e.name = "Enter your full name.";
  }

  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) {
    e.email = "Enter an email like you@example.com.";
  }

  if (!v.subject) {
    e.subject = "Choose a support topic.";
  }

  if (v.message.trim().length < 10) {
    e.message = "Write at least 10 characters.";
  }

  return e;
}

// --------------------------------------------------
// Main Contact Component
// --------------------------------------------------

export default function Contact() {
  const [data, setData] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");

  const update = (key: Field, value: string) => {
    setData((d) => ({
      ...d,
      [key]: value,
    }));

    setErrors((e) => ({
      ...e,
      [key]: undefined,
    }));

    setSent("");
  };

  // --------------------------------------------------
  // Form Submit
  // --------------------------------------------------

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found = validate(data);
    setErrors(found);

    const first = Object.keys(found)[0];

    if (first) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${first}"]`)
        ?.focus();

      return;
    }

    setBusy(true);

    try {
      const result = await createSupportTicket({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: data.subject,
        message: data.message.trim(),
      });

      const text = result.message || "Message sent successfully.";

      notify.success(text, { id: "contact-support" });
      setSent(text);
      setData(empty);
    } catch (error) {
      notify.error(
        error instanceof Error
          ? error.message
          : "Your message was not sent. Please try again.",
        { id: "contact-support" },
      );
    } finally {
      setBusy(false);
    }
  };

  // --------------------------------------------------
  // Input Props
  // --------------------------------------------------

  const field = (key: Field) => ({
    id: `contact-${key}`,
    name: key,
    value: data[key],
    required: true,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `${key}-error` : undefined,

    onChange: (e: { target: { value: string } }) =>
      update(key, e.target.value),

    className:
      "w-full rounded-xl border border-line bg-surface/70 px-4 py-3.5 text-sm font-medium text-ink outline-none transition-all duration-300 placeholder:font-normal placeholder:text-ink-muted/70 hover:border-brand/40 focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/10",
  });

  const error = (key: Field) =>
    errors[key] && (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        id={`${key}-error`}
        className="mt-1.5 text-xs font-semibold text-danger"
      >
        {errors[key]}
      </motion.p>
    );

  const label = "mb-2.5 block text-sm font-bold tracking-tight text-ink";

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-b from-surface to-white py-16 sm:py-20 lg:py-24"
      >
        {/* Background Decorations */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-20 -z-10 h-96 w-96 rounded-full bg-brand-accent/15 blur-[110px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-sky-200/25 blur-[110px]"
        />

        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}

          <SectionHeading
            id="contact-heading"
            eyebrow="We're Always Here for You"
            eyebrowIcon={<Sparkles size={14} aria-hidden="true" />}
            title="Let's start a"
            highlight="conversation"
            description="Have a question or need assistance? Our dedicated support team is ready to help you every step of the way."
            className="mb-10 sm:mb-14"
          />

          {/* Main Contact Layout */}

          <div className="grid overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_70px_-40px_rgba(11,42,74,0.45)] lg:grid-cols-[0.92fr_1.08fr]">
            {/* LEFT SIDE - CONTACT INFORMATION */}

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="relative flex flex-col overflow-hidden bg-gradient-to-br from-ink via-ink to-brand p-6 text-white sm:p-9 lg:p-11"
            >
              {/* Decorative Circles */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-300/10 blur-3xl"
              />

              <div className="relative z-10">
                {/* Badge */}

                <motion.div
                  variants={fadeUp}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-[11px] font-bold text-teal-100 backdrop-blur-md"
                >
                  <HeartPulse size={15} />
                  CARESYNC SUPPORT CENTER
                </motion.div>

                {/* Heading */}

                <motion.h3
                  variants={fadeUp}
                  className="mt-7 max-w-md text-3xl leading-[1.2] font-extrabold tracking-tight sm:text-4xl"
                >
                  We&apos;re here to <span className="text-teal-300">help you</span>{" "}
                  feel better.
                </motion.h3>

                <motion.p
                  variants={fadeUp}
                  className="mt-5 max-w-md text-sm leading-7 text-teal-50/75"
                >
                  Your healthcare journey matters to us. Whether you need
                  booking assistance, account support or general information,
                  we&apos;re just a message away.
                </motion.p>

                {/* Support Information */}

                <motion.div
                  variants={containerVariants}
                  className="mt-9 space-y-3"
                >
                  <motion.div
                    variants={fadeUp}
                    className="mb-4 flex items-center gap-2"
                  >
                    <span className="h-px w-7 bg-teal-300" />

                    <span className="text-[11px] font-extrabold tracking-[0.18em] text-teal-100 uppercase">
                      How we can help
                    </span>
                  </motion.div>

                  {support.map(({ icon: Icon, title, text }) => (
                    <motion.div
                      key={title}
                      variants={fadeUp}
                      whileHover={{
                        x: 4,
                        transition: { duration: 0.2 },
                      }}
                      className="group flex gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-colors duration-300 hover:border-teal-300/30 hover:bg-white/[0.10]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-300/15 text-teal-200 transition-colors group-hover:bg-teal-300 group-hover:text-ink">
                        <Icon size={21} />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white">
                          {title}
                        </h4>

                        <p className="mt-1 text-xs leading-5 text-teal-50/70">
                          {text}
                        </p>
                      </div>

                      <ArrowUpRight
                        size={16}
                        className="ml-auto shrink-0 text-teal-100/60 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-300"
                      />
                    </motion.div>
                  ))}
                </motion.div>

                {/* Support Availability */}

                <motion.div
                  variants={fadeUp}
                  className="mt-8 flex items-center gap-3 rounded-2xl border border-teal-300/15 bg-teal-300/[0.08] p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-300/15 text-teal-200">
                    <Clock3 size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-white">
                      We&apos;re ready to listen
                    </p>

                    <p className="mt-0.5 text-xs text-teal-50/70">
                      Submit your support request anytime.
                    </p>
                  </div>
                </motion.div>

                {/* Emergency Notice */}

                <motion.div
                  variants={fadeUp}
                  className="mt-8 rounded-2xl border border-amber-200/40 bg-amber-50 p-4 text-amber-950"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle size={19} className="shrink-0" />

                    <h4 className="text-sm font-extrabold">
                      Medical emergency?
                    </h4>
                  </div>

                  <p className="mt-2 text-xs leading-6 text-amber-900">
                    Contact your local emergency service or visit the nearest
                    emergency department. CareSync is not an emergency service.
                  </p>
                </motion.div>
              </div>

              {/* Bottom Brand */}

              <motion.div
                variants={fadeUp}
                className="relative z-10 mt-9 flex items-center gap-2 border-t border-white/15 pt-6"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-teal-200">
                  <Stethoscope size={19} />
                </div>

                <div>
                  <p className="text-sm font-extrabold tracking-wide">
                    CareSync
                  </p>

                  <p className="text-[10px] text-teal-50/60">
                    Connected Healthcare
                  </p>
                </div>
              </motion.div>
            </motion.div>

            {/* RIGHT SIDE - CONTACT FORM */}

            <motion.div
              variants={formVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="bg-white p-6 sm:p-9 lg:p-11"
            >
              {/* Form Header */}

              <div className="mb-8">
                <div className="flex items-center gap-2 text-brand">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" />

                  <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase">
                    Get in touch
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  Send us a message
                </h3>

                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Fill out the form below and our support team will get back to
                  you.
                </p>
              </div>

              {/* Form */}

              <form
                noValidate
                onSubmit={submit}
                aria-label="Support request"
                className="space-y-6"
              >
                {/* Support Topic */}

                <fieldset
                  aria-describedby={
                    errors.subject ? "subject-error" : undefined
                  }
                >
                  <legend className={label}>
                    What do you need help with?
                    <span className="ml-1 text-danger">*</span>
                  </legend>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {topics.map((topic) => (
                      <label key={topic} className="cursor-pointer">
                        <input
                          type="radio"
                          name="subject"
                          value={topic}
                          required
                          checked={data.subject === topic}
                          onChange={() => update("subject", topic)}
                          className="peer sr-only"
                        />

                        <span className="flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface/70 px-3 py-2.5 text-xs font-semibold text-ink-soft transition-all duration-200 peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 hover:border-brand/40 hover:bg-brand-soft/60">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-ink-muted/40">
                            {data.subject === topic && (
                              <span className="h-2 w-2 rounded-full bg-brand" />
                            )}
                          </span>

                          {topic}
                        </span>
                      </label>
                    ))}
                  </div>

                  {error("subject")}
                </fieldset>

                {/* Name & Email */}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={label}>
                      Full name
                      <span className="ml-1 text-danger">*</span>
                    </label>

                    <input
                      {...field("name")}
                      autoComplete="name"
                      maxLength={100}
                      placeholder="Enter your full name"
                    />

                    {error("name")}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={label}>
                      Email address
                      <span className="ml-1 text-danger">*</span>
                    </label>

                    <input
                      {...field("email")}
                      type="email"
                      autoComplete="email"
                      maxLength={150}
                      placeholder="you@example.com"
                    />

                    {error("email")}
                  </div>
                </div>

                {/* Message */}

                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-bold text-ink"
                    >
                      Your message
                      <span className="ml-1 text-danger">*</span>
                    </label>

                    <span className="text-[11px] font-medium text-ink-muted tabular-nums">
                      {data.message.length}/2000
                    </span>
                  </div>

                  <textarea
                    {...field("message")}
                    rows={5}
                    maxLength={2000}
                    placeholder="Tell us how we can help you..."
                    className={`${field("message").className} min-h-[140px] resize-y`}
                  />

                  {error("message")}
                </div>

                {/* Privacy Information */}

                <div className="flex items-start gap-3 rounded-xl border border-line bg-surface/70 p-3.5">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-brand"
                  />

                  <p className="text-xs leading-5 text-ink-soft">
                    Your information is handled securely and your message is
                    accessible to authorized CareSync administrators.
                  </p>
                </div>

                {/* Submit Button */}

                <div>
                  <motion.button
                    whileHover={!busy ? { y: -2 } : undefined}
                    whileTap={!busy ? { scale: 0.98 } : undefined}
                    type="submit"
                    disabled={busy}
                    className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-ink to-brand px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-teal-900/15 transition-all duration-300 hover:shadow-xl hover:shadow-teal-900/20 focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
                  >
                    {busy ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending your message...
                      </>
                    ) : (
                      <>
                        <Send size={17} />
                        Send message
                        <ArrowRight
                          size={17}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </motion.button>

                  <p className="mt-3 text-center text-[11px] text-ink-muted">
                    All fields are required. We&apos;re happy to help you.
                  </p>

                  {/* Success Message */}

                  <div role="status" aria-live="polite" className="mt-3">
                    {sent && (
                      <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-center gap-2 rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand"
                      >
                        <CheckCircle2 size={18} />
                        {sent}
                      </motion.p>
                    )}
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

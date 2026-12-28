
"use client";

import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Headphones,
  LifeBuoy,
  MessageCircle,
  Send,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { createSupportTicket } from "@/lib/actions/support.action";

/* ---------------------------------------
   Initial Data
--------------------------------------- */

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const topics = [
  "Appointments & Booking",
  "Payment & Refund",
  "Patient Account",
  "Doctor Registration",
  "Technical Support",
  "Other",
];

const supportItems = [
  {
    icon: MessageCircle,
    title: "General inquiries",
    description: "Questions about CareSync and our services.",
    number: "01",
  },
  {
    icon: Headphones,
    title: "Booking assistance",
    description: "Help with appointments, doctors and accounts.",
    number: "02",
  },
  {
    icon: ShieldCheck,
    title: "Secure support",
    description: "Messages are accessible to authorized admins.",
    number: "03",
  },
];

/* ---------------------------------------
   Main Component
--------------------------------------- */

export default function Contact() {
  const reduceMotion = useReducedMotion();

  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const animation = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: {
          duration: 0.5,
          ease: "easeOut" as const,
        },
      };

  /* ---------------------------------------
     Form Submission
  --------------------------------------- */

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.message.trim().length < 10) {
      toast.error("Message must contain at least 10 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createSupportTicket({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject,
        message: formData.message.trim(),
      });

      toast.success(result.message || "Message submitted successfully.");
      setFormData(initialForm);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ---------------------------------------
     Shared Styles
  --------------------------------------- */

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-[#193F5B] outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#378A88] focus:ring-4 focus:ring-[#378A88]/10";

  const labelClass =
    "mb-2 block text-[12px] font-semibold tracking-wide text-[#193F5B]";

  /* ---------------------------------------
     Render
  --------------------------------------- */

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-white py-8 sm:py-10 lg:py-12"
    >
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* --------------------------------
            Section Heading
        -------------------------------- */}

        <motion.div
          {...animation}
          className="mx-auto mb-9 max-w-3xl text-center sm:mb-11"
        >
          {/* Eyebrow */}

          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-slate-300" />

            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500 sm:text-[11px]">
              Contact & Support
            </span>

            <span className="h-px w-8 bg-slate-300" />
          </div>

          {/* Heading */}

          <h2 className="text-[34px] font-bold leading-[1.15] tracking-[-0.045em] text-[#193F5B] sm:text-[42px] lg:text-[48px]">
            We're here to
            <span className="mt-1 block font-semibold text-slate-400">
              help you.
            </span>
          </h2>

          {/* Heading Accent */}

          <div className="mx-auto mt-5 flex items-center justify-center gap-1.5">
            <span className="h-[3px] w-7 rounded-full bg-[#193F5B]" />
            <span className="h-[3px] w-2 rounded-full bg-slate-300" />
            <span className="h-[3px] w-2 rounded-full bg-slate-200" />
          </div>

          {/* Description */}

          <p className="mx-auto mt-5 max-w-lg text-[13px] leading-7 text-slate-500 sm:text-[14px]">
            Have a question? Send us a message and our team will help you.
          </p>
        </motion.div>

        {/* --------------------------------
            Main Contact Layout
        -------------------------------- */}

        <div className="grid items-start gap-7 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">

          {/* --------------------------------
              Left Information Panel
          -------------------------------- */}

          <motion.div
            {...animation}
            className="relative"
          >
            {/* Intro */}

            <div className="mb-6">
              <div className="mb-3 inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#378A88]" />

                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#378A88]">
                  We're listening
                </span>
              </div>

              <h3 className="max-w-sm text-[23px] font-bold leading-[1.3] tracking-tight text-[#193F5B] sm:text-[27px]">
                How can we make your experience better?
              </h3>

              <p className="mt-3 max-w-md text-[13px] leading-7 text-slate-500">
                Choose a topic and tell us how we can assist you.
              </p>
            </div>

            {/* Support Information */}

            <div className="space-y-3">
              {supportItems.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, x: -12 }
                    }
                    whileInView={
                      reduceMotion
                        ? undefined
                        : { opacity: 1, x: 0 }
                    }
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.08,
                    }}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-[0_8px_25px_rgba(25,63,91,0.05)] sm:p-5"
                  >
                    {/* Icon */}

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#193F5B] transition-all duration-300 group-hover:border-[#378A88]/30 group-hover:bg-[#378A88]/[0.07] group-hover:text-[#378A88]">
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </div>

                    {/* Content */}

                    <div className="min-w-0 flex-1">
                      <h4 className="text-[13px] font-bold text-[#193F5B] sm:text-sm">
                        {item.title}
                      </h4>

                      <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                        {item.description}
                      </p>
                    </div>

                    {/* Number */}

                    <span className="hidden text-[10px] font-bold tracking-widest text-slate-300 sm:block">
                      {item.number}
                    </span>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#378A88]" />
                  </motion.div>
                );
              })}
            </div>

            {/* Emergency Notice */}

            <div className="mt-5 flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100/70 text-amber-600">
                <AlertCircle className="h-[18px] w-[18px]" />
              </div>

              <div>
                <h4 className="text-[12px] font-bold text-amber-900">
                  Medical emergency?
                </h4>

                <p className="mt-1 text-[11px] leading-6 text-amber-800">
                  Contact your local emergency service or visit the nearest
                  emergency department. CareSync is not an emergency service.
                </p>
              </div>
            </div>

            {/* Availability */}

            <div className="mt-5 flex items-center gap-2.5 text-xs text-slate-500">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-[#378A88]">
                <Clock3 className="h-4 w-4" />
              </div>

              <span>Submit your request anytime.</span>
            </div>
          </motion.div>

          {/* --------------------------------
              Contact Form
          -------------------------------- */}

          <motion.div
            {...animation}
            className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(25,63,91,0.06)]"
          >
            {/* Top Accent */}

            <div className="h-1 w-full bg-[#193F5B]" />

            <div className="p-5 sm:p-7 lg:p-8">

              {/* Form Header */}

              <div className="mb-7 flex items-start justify-between gap-4 border-b border-slate-100 pb-6">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#378A88]" />

                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#378A88]">
                      Support request
                    </span>
                  </div>

                  <h3 className="text-[21px] font-bold tracking-tight text-[#193F5B] sm:text-2xl">
                    Send us a message
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    All fields are required.
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#193F5B]">
                  <LifeBuoy className="h-6 w-6" strokeWidth={1.6} />
                </div>
              </div>

              {/* Form */}

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Name & Email */}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>
                      Full name <span className="text-rose-500">*</span>
                    </label>

                    <input
                      id="contact-name"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={formData.name}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: event.target.value,
                        }))
                      }
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className={labelClass}>
                      Email address <span className="text-rose-500">*</span>
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={150}
                      autoComplete="email"
                      value={formData.email}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: event.target.value,
                        }))
                      }
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Subject */}

                <div>
                  <label htmlFor="contact-subject" className={labelClass}>
                    Support topic <span className="text-rose-500">*</span>
                  </label>

                  <select
                    id="contact-subject"
                    required
                    value={formData.subject}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        subject: event.target.value,
                      }))
                    }
                    className={`${inputClass} cursor-pointer appearance-none [&>option:hover]:bg-slate-100 [&>option:checked]:bg-slate-100`}
                    style={{ colorScheme: "light" }}
                  >
                    <option value="" disabled>
                      Select a topic
                    </option>

                    {topics.map((topic) => (
                      <option
                        key={topic}
                        value={topic}
                        className="bg-white text-[#193F5B] checked:bg-slate-100"
                      >
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message */}

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label htmlFor="contact-message" className={labelClass}>
                      Your message <span className="text-rose-500">*</span>
                    </label>

                    <span className="text-[10px] font-medium tabular-nums text-slate-400">
                      {formData.message.length}/2000
                    </span>
                  </div>

                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    value={formData.message}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        message: event.target.value,
                      }))
                    }
                    placeholder="Tell us how we can help..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-[#193F5B] outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#378A88] focus:ring-4 focus:ring-[#378A88]/10"
                  />

                  <p className="mt-1.5 text-[10px] text-slate-400">
                    Minimum 10 characters.
                  </p>
                </div>

                {/* Submit Button */}

                <div className="border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#193F5B] px-5 py-3 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#245575] hover:shadow-lg hover:shadow-[#193F5B]/15 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        Submit support request
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                  <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#378A88]" />
                    Your information is handled securely.
                  </p>
                </div>
              </form>
            </div>
          </motion.div>
        </div>

        {/* --------------------------------
            Bottom CTA
        -------------------------------- */}

        <motion.div
          {...animation}
          className="mt-9 flex flex-col justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#378A88]" />

              <h3 className="text-sm font-bold text-[#193F5B]">
                Looking for a specialist?
              </h3>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Find the right doctor for your healthcare needs.
            </p>
          </div>

          <Link
            href="/doctors"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#378A88]/25 bg-white px-5 py-3 text-xs font-bold text-[#378A88] transition-all duration-300 hover:border-[#378A88] hover:bg-[#378A88] hover:text-white sm:self-auto"
          >
            Explore specialists
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

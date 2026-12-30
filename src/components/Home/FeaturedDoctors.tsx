
 // Server Component: no "use client" here. Animations come from "framer-motion/client".
import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { MotionConfig, type Variants } from "framer-motion";
import * as motion from "framer-motion/client";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  GraduationCap,
  MapPin,
  Stethoscope,
} from "lucide-react";

import SectionHeading from "@/components/Shared/SectionHeading";
import { getDoctors } from "@/lib/actions/doctor.action";

type FeaturedDoctor = {
  id: string;
  name: string;
  image: string | null;
  degree: string;
  specialization: string;
  experience: number;
  consultationFee: number;
  clinicName?: string;
  clinicAddress?: string;
};

type ApiDoctor = Omit<FeaturedDoctor, "name" | "image"> & {
  isVerified: boolean;
  user?: { name?: string; image?: string | null } | null;
};

const ease = [0.22, 1, 0.36, 1] as const;

const stagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const rise: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease,
    },
  },
};

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function getInitials(name: string) {
  return name
    .replace(/^(dr|prof)\.?\s+/i, "")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// --------------------------------------------------
// Doctor Photo
// --------------------------------------------------

function DoctorPhoto({ doctor }: { doctor: FeaturedDoctor }) {
  return (
    <div
      role="img"
      aria-label={doctor.name}
      className="relative flex h-full items-center justify-center overflow-hidden bg-gradient-to-br from-teal-50 to-sky-100"
    >
      {/* Initial fallback */}
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-2xl font-extrabold text-ink shadow-md">
        {getInitials(doctor.name)}
      </span>

      {doctor.image && (
        <Image
          src={doctor.image}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 340px, 300px"
          className="object-cover object-top transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
        />
      )}
    </div>
  );
}

// --------------------------------------------------
// Doctor Card
// --------------------------------------------------

function DoctorCard({ doctor }: { doctor: FeaturedDoctor }) {
  return (
    <motion.li
      variants={rise}
      whileHover={{
        y: -6,
        transition: { duration: 0.25 },
      }}
      className="w-full max-w-[340px] sm:w-[calc(50%-12px)] sm:max-w-[340px] lg:w-[calc(25%-18px)]"
    >
      <article className="group flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-2.5 shadow-sm transition-[border-color,box-shadow] duration-300 hover:border-teal-600/40 hover:shadow-xl hover:shadow-ink/10">

        {/* Image Section */}
        <div className="relative h-[230px] overflow-hidden rounded-[20px] bg-slate-100">
          <DoctorPhoto doctor={doctor} />

          {/* Verified Badge */}
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[10px] font-bold text-teal-800 shadow-md backdrop-blur-sm">
            <BadgeCheck size={14} />
            Verified
          </span>

          {/* Experience Badge */}
          <span className="absolute bottom-3 right-3 rounded-full border border-white/10 bg-ink/90 px-3 py-1.5 text-[10px] font-bold text-white shadow-md backdrop-blur-sm">
            {doctor.experience}{" "}
            {doctor.experience === 1 ? "yr" : "yrs"} exp.
          </span>
        </div>

        {/* Card Content */}
        <div className="flex flex-1 flex-col px-3 pb-3 pt-4">

          {/* Specialization */}
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-teal-700">
            {doctor.specialization}
          </p>

          {/* Doctor Name */}
          <h3
            className="mt-1.5 truncate text-lg font-extrabold tracking-tight text-ink"
            title={doctor.name}
          >
            {doctor.name}
          </h3>

          {/* Doctor Information */}
          <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
            {[
              {
                icon: GraduationCap,
                text: doctor.degree,
              },
              {
                icon: Building2,
                text: doctor.clinicName,
              },
              {
                icon: MapPin,
                text: doctor.clinicAddress,
              },
            ].map(
              ({ icon: Icon, text }, index) =>
                text && (
                  <li
                    key={index}
                    className="flex min-w-0 items-center gap-2.5"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-teal-700 transition-colors group-hover:bg-teal-50">
                      <Icon size={15} />
                    </span>

                    <span
                      className="min-w-0 flex-1 truncate font-medium"
                      title={text}
                    >
                      {text}
                    </span>
                  </li>
                ),
            )}
          </ul>

          {/* Pricing and Booking */}
          <div className="mt-auto pt-4">
            <div className="flex items-end justify-between gap-2 border-t border-dashed border-slate-200 pt-3.5">

              {/* Consultation Fee */}
              <p className="min-w-0">
                <span className="block text-[10px] font-semibold text-slate-500">
                  Consultation fee
                </span>

                <span className="mt-0.5 block text-xl font-extrabold leading-tight text-ink">
                  à§³{doctor.consultationFee.toLocaleString("en-US")}
                </span>
              </p>

              {/* Book Button */}
              <Link
                href={`/doctors/${doctor.id}`}
                aria-label={`View ${doctor.name}'s profile and book`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-ink to-brand px-4 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:shadow-lg hover:shadow-teal-900/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                Book

                <ArrowRight
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </motion.li>
  );
}

// --------------------------------------------------
// Featured Doctors Section
// --------------------------------------------------

export default async function FeaturedDoctors() {
  let doctors: FeaturedDoctor[] = [];
  let failed = false;

  try {
    const result = await getDoctors({
      sortBy: "experience",
      sortOrder: "desc",
      page: 1,
      limit: 12,
    });

    if (result.success) {
      doctors = (result.doctors as ApiDoctor[])
        .filter((doctor) => doctor.isVerified)
        .slice(0, 4)
        .map((doctor) => ({
          id: doctor.id,
          name: doctor.user?.name || "Medical Specialist",
          image: doctor.user?.image || null,
          degree: doctor.degree,
          specialization: doctor.specialization,
          experience: doctor.experience,
          consultationFee: doctor.consultationFee,
          clinicName: doctor.clinicName,
          clinicAddress: doctor.clinicAddress,
        }));
    } else {
      failed = true;
    }
  } catch (error) {
    // Rethrow Next.js control-flow signals (redirect, prerender, etc.)
    unstable_rethrow(error);

    console.error("Failed to load featured doctors:", error);
    failed = true;
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="featured-doctors-heading"
        className="relative isolate overflow-hidden bg-gradient-to-b from-white to-surface py-14 sm:py-20"
      >
        {/* Background Decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 -z-10 h-80 w-80 rounded-full bg-teal-200/30 blur-[100px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-200/30 blur-[100px]"
        />

        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <SectionHeading
            id="featured-doctors-heading"
            eyebrow="Featured Medical Specialists"
            eyebrowIcon={<Stethoscope size={14} aria-hidden="true" />}
            title="Care you can trust, from"
            highlight="verified experts"
            description="Compare experience, clinic and consultation fee, then book the specialist who fits your needs."
          />

          {/* Doctors Grid */}
          {doctors.length > 0 ? (
            <motion.ul
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{
                once: true,
                amount: 0.1,
              }}
              className="mt-10 flex flex-wrap justify-center gap-5 sm:mt-12"
            >
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                />
              ))}
            </motion.ul>
          ) : (
            /* Empty State */
            <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Stethoscope
                size={32}
                className="mx-auto text-teal-700"
              />

              <h3 className="mt-4 text-lg font-extrabold text-ink">
                {failed
                  ? "Specialists could not be loaded"
                  : "Specialists coming soon"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {failed
                  ? "Please refresh the page in a moment."
                  : "Verified specialists will appear here once approved."}
              </p>
            </div>
          )}

          {/* View All Button */}
          <div className="mt-10 text-center">
            <Link
              href="/doctors"
              className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-6 py-3 text-sm font-bold text-ink transition-all duration-300 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              View all specialists

              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}


import Link from "next/link";
import Image from "next/image";
import {
  BadgeCheck,
  BriefcaseMedical,
  MapPin,
  MoveUpRight,
  Stethoscope,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { getDoctors } from "@/lib/actions/doctor.action";

type FeaturedDoctor = {
  id: string;
  degree: string;
  specialization: string;
  experience: number;
  consultationFee: number;
  clinicName?: string;
  clinicAddress?: string;
  isVerified: boolean;
  user?: {
    name?: string;
    image?: string | null;
  } | null;
};

const accents = [
  { color: "#3978ed", soft: "#eaf1ff" },
  { color: "#269b86", soft: "#e7f7f3" },
  { color: "#e69b36", soft: "#fff5e8" },
  { color: "#8b70d6", soft: "#f1edff" },
];

export default async function FeaturedDoctors() {
  const result = await getDoctors({
    sortBy: "experience",
    sortOrder: "desc",
    page: 1,
    limit: 4,
  });

  const doctors: FeaturedDoctor[] = result.success
    ? (result.doctors as FeaturedDoctor[])
    : [];

  return (
    <section className="relative overflow-hidden bg-[#f5f8fc] py-12 sm:py-16 lg:py-20">

      {/* Premium Background Decorations */}
      <div className="pointer-events-none absolute -left-40 top-32 h-96 w-96 rounded-full bg-blue-100/40 blur-[100px]" />

      <div className="pointer-events-none absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-teal-100/40 blur-[100px]" />

      {/* Scroll Reveal Animation */}
      <style>{`
        @keyframes featuredRevealUp {
          0% {
            opacity: 0;
            transform: translate3d(0, 65px, 0) scale(0.96);
          }

          70% {
            opacity: 1;
          }

          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }

        @keyframes featuredHeadingReveal {
          from {
            opacity: 0;
            transform: translate3d(0, 40px, 0);
          }

          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .featured-reveal {
          opacity: 0;
          transform: translate3d(0, 65px, 0) scale(0.96);
          transition:
            opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity, transform;
        }

        .featured-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }

        .featured-heading-reveal {
          opacity: 0;
          transform: translate3d(0, 40px, 0);
          transition:
            opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .featured-heading-reveal.is-visible {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .featured-hanging-line {
          transform: scaleY(0);
          transform-origin: top;
          transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
          transition-delay: 0.25s;
        }

        .featured-reveal.is-visible .featured-hanging-line {
          transform: scaleY(1);
        }

        .featured-hanging-ring {
          opacity: 0;
          transform: translateX(-50%) scale(0.5) rotate(-20deg);
          transition:
            opacity 0.6s ease,
            transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
          transition-delay: 0.35s;
        }

        .featured-reveal.is-visible .featured-hanging-ring {
          opacity: 1;
          transform: translateX(-50%) scale(1) rotate(0deg);
        }

        .featured-hanging-ring:hover {
          transform: translateX(-50%) scale(1.12) rotate(12deg) !important;
        }

        @media (prefers-reduced-motion: reduce) {
          .featured-reveal,
          .featured-heading-reveal,
          .featured-hanging-line,
          .featured-hanging-ring {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section Heading */}
        <div
          data-featured-reveal
          className="featured-heading-reveal mx-auto mb-9 max-w-2xl text-center sm:mb-10 lg:mb-12"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-4 py-2 shadow-sm">
            <Sparkles size={15} className="text-teal-700" />

            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-800">
              Meet Our Specialists
            </span>
          </div>

          <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Expert Doctors,
            <span className="mt-1 block text-teal-700">
              Exceptional Care.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:mt-4 sm:text-base">
            Meet our experienced and verified medical professionals,
            committed to providing personalized healthcare and
            exceptional treatment for every patient.
          </p>

          {/* Decorative Divider */}
          <div className="mx-auto mt-5 flex items-center justify-center gap-2">
            <span className="h-[3px] w-10 rounded-full bg-teal-700" />
            <span className="h-[3px] w-3 rounded-full bg-teal-300" />
            <span className="h-[3px] w-2 rounded-full bg-teal-200" />
          </div>
        </div>

        {/* Doctors Section */}
        {doctors.length > 0 ? (
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-0">

            {doctors.map((doctor, index) => {
              const accent = accents[index % accents.length];

              return (
                <article
                  key={doctor.id}
                  data-featured-reveal
                  style={{
                    transitionDelay: `${index * 160}ms`,
                    "--doctor-accent": accent.color,
                    "--doctor-soft": accent.soft,
                  } as React.CSSProperties}
                  className={`featured-reveal group relative pt-12 ${
                    index % 2 === 1 ? "lg:translate-y-16" : ""
                  }`}
                >

                  {/* Hanging Dashed Line */}
                  <div className="featured-hanging-line absolute left-1/2 top-0 h-12 -translate-x-1/2 border-l border-dashed border-slate-400/80" />

                  {/* Hanging Circular Ring */}
                  <div
                    className="featured-hanging-ring absolute left-1/2 top-5 z-20 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border-[7px] border-white shadow-[0_5px_15px_rgba(15,23,42,0.12)]"
                    style={{ backgroundColor: accent.color }}
                  >
                    <div className="h-6 w-6 rounded-full bg-white shadow-inner" />
                  </div>

                  {/* Doctor Card */}
                  <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white bg-white shadow-[0_10px_35px_rgba(30,55,90,0.07)] transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:shadow-[0_22px_45px_rgba(30,55,90,0.13)]">

                    {/* Doctor Image */}
                    <div
                      className="relative h-[225px] shrink-0 overflow-hidden"
                      style={{ backgroundColor: accent.soft }}
                    >
                      {doctor.user?.image ? (
                        <Image
                          src={doctor.user.image}
                          alt={doctor.user.name || "Medical specialist"}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-sm">
                            <BriefcaseMedical
                              size={42}
                              strokeWidth={1.3}
                              style={{ color: accent.color }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Image Bottom Gradient */}
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/20 to-transparent" />

                      {/* Verified Badge */}
                      {doctor.isVerified && (
                        <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur">
                          <BadgeCheck size={14} className="text-emerald-600" />

                          <span className="text-[10px] font-bold text-slate-700">
                            Verified
                          </span>
                        </div>
                      )}

                      {/* Experience Badge */}
                      <div className="absolute bottom-3 right-3 rounded-xl border border-white/30 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Experience
                        </p>

                        <p className="text-sm font-bold text-slate-800">
                          {doctor.experience} Years
                        </p>
                      </div>
                    </div>

                    {/* Doctor Information */}
                    <div className="flex flex-1 flex-col px-5 pb-5 pt-5 text-center">

                      {/* Specialization */}
                      <div className="mb-3">
                        <span
                          className="inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            color: accent.color,
                            backgroundColor: accent.soft,
                          }}
                        >
                          {doctor.specialization}
                        </span>
                      </div>

                      {/* Doctor Name */}
                      <h3 className="line-clamp-1 text-[17px] font-bold tracking-tight text-slate-900 transition-colors group-hover:text-teal-700">
                        {doctor.user?.name || "Medical Specialist"}
                      </h3>

                      {/* Decorative Accent */}
                      <div
                        className="mx-auto my-3 h-[3px] w-9 rounded-full"
                        style={{ backgroundColor: accent.color }}
                      />

                      {/* Degree */}
                      <div className="flex min-h-10 items-center justify-center gap-2">
                        <GraduationCap
                          size={15}
                          className="shrink-0 text-slate-400"
                        />

                        <p className="line-clamp-2 text-xs leading-5 text-slate-500">
                          {doctor.degree}
                        </p>
                      </div>

                      {/* Clinic Details */}
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-left">

                        {doctor.clinicName && (
                          <div className="flex items-center gap-2.5">
                            <BriefcaseMedical
                              size={15}
                              className="shrink-0"
                              style={{ color: accent.color }}
                            />

                            <span className="truncate text-xs font-medium text-slate-600">
                              {doctor.clinicName}
                            </span>
                          </div>
                        )}

                        {doctor.clinicAddress && (
                          <div className="flex items-center gap-2.5">
                            <MapPin
                              size={15}
                              className="shrink-0"
                              style={{ color: accent.color }}
                            />

                            <span className="line-clamp-1 text-xs text-slate-500">
                              {doctor.clinicAddress}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Consultation Fee */}
                      <div className="mt-auto pt-5">
                        <div className="mb-4 flex items-center justify-between border-t border-slate-100 pt-4">

                          <div className="text-left">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                              Consultation Fee
                            </p>

                            <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
                              ৳{doctor.consultationFee}
                            </p>
                          </div>

                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors group-hover:text-white"
                            style={{
                              backgroundColor: accent.soft,
                              color: accent.color,
                            }}
                          >
                            <Stethoscope size={19} />
                          </span>
                        </div>

                        {/* View Profile Button */}
                        <Link
                          href={`/doctors/${doctor.id}`}
                          className="group/btn flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold text-white shadow-sm transition-all duration-300 hover:brightness-95"
                          style={{ backgroundColor: accent.color }}
                        >
                          View Doctor Profile

                          <MoveUpRight
                            size={15}
                            className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Stethoscope size={35} className="mx-auto text-teal-700" />

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              Specialists Coming Soon
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Our verified medical specialists will be featured here as
              they become available.
            </p>
          </div>
        )}
      </div>

      {/* Intersection Observer */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (() => {
              const initializeFeaturedReveal = () => {
                const elements = document.querySelectorAll(
                  '[data-featured-reveal]:not([data-reveal-ready])'
                );

                if (!elements.length) return;

                const observer = new IntersectionObserver(
                  (entries) => {
                    entries.forEach((entry) => {
                      if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                      }
                    });
                  },
                  {
                    threshold: 0.12,
                    rootMargin: '0px 0px -35px 0px'
                  }
                );

                elements.forEach((element) => {
                  element.setAttribute('data-reveal-ready', 'true');
                  observer.observe(element);
                });
              };

              if (document.readyState === 'loading') {
                document.addEventListener(
                  'DOMContentLoaded',
                  initializeFeaturedReveal,
                  { once: true }
                );
              } else {
                initializeFeaturedReveal();
              }
            })();
          `,
        }}
      />
    </section>
  );
}

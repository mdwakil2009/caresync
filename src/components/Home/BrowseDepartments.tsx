"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig, motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Stethoscope,
  Users,
  ArrowRight,
} from "lucide-react";

import SectionHeading from "@/components/Shared/SectionHeading";
import {
  getDepartments,
  type Department,
} from "@/lib/actions/department.action";

/* -----------------------------------------
   Animation Variants
----------------------------------------- */

const galleryVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
      delayChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 35,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const bottomLinkVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* -----------------------------------------
   Department Image Configuration
----------------------------------------- */

type DepartmentStyle = {
  image: string;
  description: string;
  position: string;
};

const departmentStyles: Record<string, DepartmentStyle> = {
  cardiology: {
    image:
      "https://images.unsplash.com/photo-1618939304347-e91b1f33d2ab?q=80&w=687&auto=format&fit=crop",
    description: "Heart & Cardiovascular Care",
    position: "50% 42%",
  },

  neurology: {
    image:
      "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?q=80&w=1331&auto=format&fit=crop",
    description: "Brain & Nervous System",
    position: "50% 38%",
  },

  pediatrics: {
    image:
      "https://images.unsplash.com/photo-1632052999447-e542d08d4f7d?q=80&w=937&auto=format&fit=crop",
    description: "Specialized Child Healthcare",
    position: "50% 35%",
  },

  dermatology: {
    image:
      "https://images.unsplash.com/photo-1731514771613-991a02407132?q=80&w=687&auto=format&fit=crop",
    description: "Skin & Hair Care",
    position: "50% 40%",
  },

  orthopedics: {
    image:
      "https://images.unsplash.com/photo-1763198302243-51142ba5b24a?q=80&w=822&auto=format&fit=crop",
    description: "Bone & Joint Treatment",
    position: "50% 38%",
  },

  "general medicine": {
    image:
      "https://images.unsplash.com/photo-1579723798913-390e4be1d6ae?q=80&w=1170&auto=format&fit=crop",
    description: "Complete General Healthcare",
    position: "50% 45%",
  },

  medicine: {
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85",
    description: "Complete General Healthcare",
    position: "50% 40%",
  },
};

/* -----------------------------------------
   Default Department Image
----------------------------------------- */

const defaultDepartmentStyle: DepartmentStyle = {
  image:
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85",
  description: "Specialized Medical Care",
  position: "50% 40%",
};

/* -----------------------------------------
   Gallery Image Heights
----------------------------------------- */

// Staggered gallery. Each desktop column totals 560px, so the bottoms line up.
const imageHeights = [
  "h-[220px] lg:h-[200px]",
  "h-[220px] sm:h-[310px] lg:h-[360px]",
  "h-[220px] sm:h-[310px] lg:h-[320px]",
  "h-[220px] lg:h-[240px]",
  "h-[220px] sm:h-[260px] lg:h-[260px]",
  "h-[220px] sm:h-[260px] lg:h-[300px]",
];

/* -----------------------------------------
   Main Component
----------------------------------------- */

export default function BrowseDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadDepartments() {
      try {
        const result = await getDepartments();

        if (!mounted) return;

        if (result.success) setDepartments(result.departments);
        else setFailed(true);
      } catch (error) {
        console.error("Failed to load departments:", error);
        if (mounted) setFailed(true);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadDepartments();

    return () => {
      mounted = false;
    };
  }, []);

  /* Split departments into three columns */
  const columns = [
    departments.slice(0, 2),
    departments.slice(2, 4),
    departments.slice(4, 6),
  ];

  // On tablets the third column spans the full width, so no half is left empty
  const columnClass = (index: number) =>
    index === 2
      ? "flex flex-col gap-5 sm:col-span-2 sm:grid sm:grid-cols-2 lg:col-span-1 lg:flex"
      : "flex flex-col gap-5";

  const gridClass =
    "mt-10 grid grid-cols-1 items-start gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="departments"
        aria-labelledby="departments-heading"
        className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-b from-white to-surface py-14 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 -z-10 h-80 w-80 rounded-full bg-teal-200/30 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-sky-200/30 blur-[100px]"
        />

      <div className="mx-auto max-w-[1259px] px-4 sm:px-6 lg:px-8">
          {/* Heading */}
          <SectionHeading
            id="departments-heading"
            eyebrow="Clinics & Departments"
            eyebrowIcon={<Building2 size={14} aria-hidden="true" />}
            title="Find the right care for"
            highlight="every health need"
            description="Explore our medical departments and discover experienced specialists dedicated to your health and wellbeing."
          />

          {loading ? (
            <div
              role="status"
              aria-label="Loading departments"
              className={gridClass}
            >
              {[0, 1, 2].map((columnIndex) => (
                <div key={columnIndex} className={columnClass(columnIndex)}>
                  {[0, 1].map((itemIndex) => (
                    <div
                      key={itemIndex}
                      className="animate-pulse rounded-3xl border border-slate-200/80 bg-white p-2"
                    >
                      <div
                        className={`${imageHeights[columnIndex * 2 + itemIndex]} rounded-[18px] bg-slate-100`}
                      />
                      <div className="mx-2.5 my-4 h-5 w-2/3 rounded bg-slate-100" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : departments.length > 0 ? (
            <motion.div
              variants={galleryVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.08 }}
              className={gridClass}
            >
              {columns.map((column, columnIndex) => (
                <div key={columnIndex} className={columnClass(columnIndex)}>
                  {column.map((department, itemIndex) => {
                    const style =
                      departmentStyles[department.name.toLowerCase().trim()] ||
                      defaultDepartmentStyle;

                    return (
                      <motion.div
                        key={department._id}
                        variants={cardVariants}
                        whileHover={{ y: -6, transition: { duration: 0.25 } }}
                      >
                        <Link
                          href={`/doctors?specialization=${encodeURIComponent(department.name)}`}
                          className="group block rounded-3xl border border-slate-200/80 bg-white p-2 shadow-sm outline-none transition-[border-color,box-shadow] duration-300 hover:border-teal-600/40 hover:shadow-xl hover:shadow-ink/10 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                        >
                          <div
                            className={`relative ${imageHeights[columnIndex * 2 + itemIndex]} overflow-hidden rounded-[18px] bg-gradient-to-br from-teal-100 to-sky-100`}
                          >
                            <Stethoscope
                              aria-hidden="true"
                              size={44}
                              strokeWidth={1.4}
                              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-700/40"
                            />

                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={style.image}
                              alt=""
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                              style={{ objectPosition: style.position }}
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />

                            <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-ink shadow-md">
                              <Users size={13} className="text-teal-700" />
                              {department.specialists}{" "}
                              {department.specialists === 1
                                ? "Specialist"
                                : "Specialists"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3 px-2.5 pb-1.5 pt-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-base font-extrabold text-ink transition-colors group-hover:text-teal-700">
                                {department.name}
                              </h3>
                              <p className="mt-0.5 truncate text-xs text-slate-500">
                                {style.description}
                              </p>
                            </div>

                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 transition-all duration-300 group-hover:rotate-45 group-hover:bg-ink group-hover:text-white motion-reduce:transform-none">
                              <ArrowUpRight size={17} />
                            </span>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          ) : (
            <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Stethoscope size={32} className="mx-auto text-teal-700" />
              <h3 className="mt-4 text-lg font-extrabold text-ink">
                {failed
                  ? "Departments could not be loaded"
                  : "No departments available"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {failed
                  ? "Please refresh the page in a moment."
                  : "Departments will appear here once the administrator adds them."}
              </p>
            </div>
          )}

          {!loading && departments.length > 0 && (
            <motion.div
              variants={bottomLinkVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              className="mt-10 text-center"
            >
              <Link
                href="/doctors"
                className="group inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-6 py-3 text-sm font-bold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                Explore all specialists
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}

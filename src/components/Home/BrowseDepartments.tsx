
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  HeartPulse,
  Stethoscope,
  Users,
  ArrowRight,
} from "lucide-react";

import {
  getDepartments,
  type Department,
} from "@/lib/actions/department.action";

/* -----------------------------------------
   Animation Variants
----------------------------------------- */

const headingVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.12,
    },
  },
};

const headingChildVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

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

const imageHeights = [
  "h-[190px] sm:h-[205px] lg:h-[190px]",
  "h-[290px] sm:h-[330px] lg:h-[370px]",
  "h-[240px] sm:h-[270px] lg:h-[270px]",
  "h-[190px] sm:h-[210px] lg:h-[215px]",
  "h-[290px] sm:h-[320px] lg:h-[320px]",
  "h-[190px] sm:h-[210px] lg:h-[195px]",
];

/* -----------------------------------------
   Main Component
----------------------------------------- */

export default function BrowseDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadDepartments() {
      try {
        const result = await getDepartments();

        if (mounted && result.success) {
          setDepartments(result.departments);
        }
      } catch (error) {
        console.error("Failed to load departments:", error);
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

  return (
   <section
  id="departments"
  className="relative overflow-hidden bg-white py-14 sm:py-16 lg:py-[76px]"
>

      {/* Background Decorations */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none absolute -left-40 top-32 h-80 w-80 rounded-full bg-blue-50/70 blur-[110px]"
      />

      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay: 0.2 }}
        className="pointer-events-none absolute -right-40 bottom-16 h-80 w-80 rounded-full bg-teal-50/60 blur-[110px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* ---------------------------------
            Animated Section Heading
        --------------------------------- */}

        <motion.div
          variants={headingVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.35,
          }}
          className="mx-auto mb-9 max-w-2xl text-center sm:mb-11"
        >
          {/* Eyebrow */}
          <motion.div
            variants={headingChildVariants}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-4 py-2"
          >
            <HeartPulse
              size={15}
              className="text-[#3978ED]"
            />

            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#3978ED]">
              Explore Our Specialties
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h2
            variants={headingChildVariants}
            className="text-[30px] font-bold leading-[1.2] tracking-[-0.04em] text-[#193F5B] sm:text-4xl lg:text-[44px]"
          >
            Find the Right Care for

            <span className="mt-1 block text-[#3978ED]">
              Every Health Need
            </span>
          </motion.h2>

          {/* Description */}
          <motion.p
            variants={headingChildVariants}
            className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-500 sm:text-[15px]"
          >
            Explore our medical departments and discover experienced
            specialists dedicated to your health and wellbeing.
          </motion.p>

          {/* Decorative Divider */}
          <motion.div
            variants={headingChildVariants}
            className="mt-5 flex items-center justify-center gap-2"
          >
            <span className="h-[3px] w-9 rounded-full bg-[#3978ED]" />
            <span className="h-[3px] w-3 rounded-full bg-blue-300" />
            <span className="h-[3px] w-1.5 rounded-full bg-blue-200" />
          </motion.div>
        </motion.div>

        {/* ---------------------------------
            Loading Skeleton
        --------------------------------- */}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse"
              >
                <div
                  className={`${imageHeights[index]} rounded-sm bg-slate-100`}
                />

                <div className="mt-4 h-5 w-2/3 rounded bg-slate-100" />

                <div className="mt-3 h-px w-full bg-slate-100" />
              </div>
            ))}
          </div>
        ) : departments.length > 0 ? (

          /* ---------------------------------
              Animated Masonry Gallery
          --------------------------------- */

          <motion.div
            variants={galleryVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.08,
            }}
            className="grid grid-cols-1 items-start gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6"
          >

            {columns.map((column, columnIndex) => (
              <div
                key={columnIndex}
                className="flex flex-col gap-5 sm:gap-6"
              >

                {column.map((department, itemIndex) => {
                  const normalizedName = department.name
                    .toLowerCase()
                    .trim();

                  const style =
                    departmentStyles[normalizedName] ||
                    defaultDepartmentStyle;

                  const globalIndex = columnIndex * 2 + itemIndex;

                  const imageHeight =
                    imageHeights[
                      globalIndex % imageHeights.length
                    ];

                  return (
                    <motion.div
                      key={department._id}
                      variants={cardVariants}
                      whileHover={{
                        y: -5,
                        transition: {
                          duration: 0.3,
                          ease: "easeOut",
                        },
                      }}
                    >
                      <Link
                        href={`/doctors?specialization=${encodeURIComponent(
                          department.name
                        )}`}
                        className="group block outline-none focus-visible:ring-2 focus-visible:ring-[#3978ED] focus-visible:ring-offset-4"
                      >

                        {/* Department Image */}
                        <div
                          className={`relative ${imageHeight} overflow-hidden rounded-[3px] bg-slate-100`}
                        >
                          {/* Image Motion */}
                          <motion.img
                            src={style.image}
                            alt={`${department.name} medical department`}
                            loading="lazy"
                            initial={{
                              scale: 1.08,
                            }}
                            whileInView={{
                              scale: 1,
                            }}
                            viewport={{
                              once: true,
                            }}
                            whileHover={{
                              scale: 1.07,
                            }}
                            transition={{
                              duration: 0.9,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                            style={{
                              objectPosition: style.position,
                            }}
                          />

                          {/* Image Overlay */}
                          <motion.div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102C41]/45 via-transparent to-transparent"
                            initial={{
                              opacity: 0,
                            }}
                            whileHover={{
                              opacity: 1,
                            }}
                            transition={{
                              duration: 0.35,
                            }}
                          />

                          {/* Specialist Count */}
                          <motion.div
                            initial={{
                              opacity: 0,
                              y: 12,
                            }}
                            whileHover={{
                              opacity: 1,
                              y: 0,
                            }}
                            transition={{
                              duration: 0.35,
                              ease: "easeOut",
                            }}
                            className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/40 bg-white/95 px-3 py-2 shadow-lg backdrop-blur-md"
                          >
                            <Users
                              size={13}
                              className="text-[#3978ED]"
                            />

                            <span className="text-[10px] font-bold text-[#193F5B]">
                              {department.specialists}{" "}
                              {department.specialists === 1
                                ? "Specialist"
                                : "Specialists"}
                            </span>
                          </motion.div>

                          {/* Explore Arrow */}
                          <motion.div
                            initial={{
                              opacity: 0,
                              scale: 0.8,
                              y: 8,
                            }}
                            whileHover={{
                              opacity: 1,
                              scale: 1,
                              y: 0,
                            }}
                            transition={{
                              duration: 0.3,
                              ease: "easeOut",
                            }}
                            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#193F5B] shadow-md"
                          >
                            <ArrowUpRight size={19} />
                          </motion.div>
                        </div>

                        {/* Department Information */}
                        <div className="flex items-center justify-between gap-3 border-b border-slate-200 py-3.5">

                          <div className="min-w-0">

                            <h3 className="truncate font-serif text-base font-medium tracking-tight text-[#193F5B] transition-colors duration-300 group-hover:text-[#3978ED] sm:text-[17px]">
                              {department.name}
                            </h3>

                            <p className="mt-1 truncate text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
                              {style.description}
                            </p>

                          </div>

                          {/* Animated Arrow */}
                          <motion.span
                            className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors duration-300 group-hover:text-[#3978ED]"
                            whileHover={{
                              x: 4,
                              y: -4,
                            }}
                            transition={{
                              duration: 0.25,
                              ease: "easeOut",
                            }}
                          >
                            <ArrowUpRight size={18} />
                          </motion.span>

                        </div>
                      </Link>
                    </motion.div>
                  );
                })}

              </div>
            ))}

          </motion.div>

        ) : (

          /* ---------------------------------
              Empty State
          --------------------------------- */

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.6,
            }}
            className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-[#3978ED]">
              <Stethoscope size={27} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-[#193F5B]">
              No Departments Available
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Medical departments will appear here once they are
              added by the administrator.
            </p>
          </motion.div>
        )}

        {/* ---------------------------------
            Animated Bottom Link
        --------------------------------- */}

        {!loading && departments.length > 0 && (
          <motion.div
            variants={bottomLinkVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.5,
            }}
            className="mt-9 flex justify-center sm:mt-11"
          >
            <Link
              href="/doctors"
              className="group inline-flex items-center gap-2 border-b border-[#3978ED]/30 pb-1.5 text-sm font-semibold text-[#3978ED] transition-colors duration-300 hover:border-[#3978ED] hover:text-blue-800"
            >
              Explore all specialists

              <motion.span
                className="inline-flex"
                whileHover={{
                  x: 5,
                }}
                transition={{
                  duration: 0.25,
                }}
              >
                <ArrowRight size={16} />
              </motion.span>
            </Link>
          </motion.div>
        )}

      </div>
    </section>
  );
}

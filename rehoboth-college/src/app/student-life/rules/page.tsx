import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Rules & Regulations",
  description:
    "The standards of appearance, punctuality, conduct, honesty and care of property expected of students.",
};

const groups = [
  {
    title: "Uniform and appearance",
    points: [
      "Wear the school uniform neatly, cleanly and completely.",
      "Keep hair and personal grooming tidy, as directed by the school.",
      "Present yourself with pride — appearance is part of the school's daily standard.",
    ],
  },
  {
    title: "Punctuality",
    points: [
      "Arrive at school on time, ready for the day to begin.",
      "Be in class, on time, for every lesson.",
      "Settle to work quickly and use class time well.",
    ],
  },
  {
    title: "Respect and conduct",
    points: [
      "Show respect to teachers, staff, fellow students and visitors at all times.",
      "Speak and behave courteously, both on campus and beyond it.",
      "Conduct yourself in a way that honours the school and your family.",
    ],
  },
  {
    title: "Honesty",
    points: [
      "Do your own work — cheating in any form is not tolerated.",
      "Be truthful in word and in action.",
      "Report wrongdoing rather than join in it.",
    ],
  },
  {
    title: "Care of school property",
    points: [
      "Take care of classrooms, laboratories, the library and school equipment.",
      "Do not deface, damage or misuse anything that belongs to the school.",
      "Report any damage you find so it can be put right.",
    ],
  },
  {
    title: "Phones and gadgets",
    points: [
      "Mobile phones and gadgets may be brought to school only as permitted by the school.",
      "Use them only in the way and at the times the school allows.",
      "The school may withdraw any gadget used against its rules.",
    ],
  },
  {
    title: "Movement",
    points: [
      "Stay within the school bounds during the school day.",
      "Move around the campus only at the proper times and with permission where required.",
      "Never leave the school premises without authorisation.",
    ],
  },
];

export default function RulesPage() {
  return (
    <>
      <PageHeader
        title="Rules & Regulations"
        intro="Clear, fair standards that keep the school a safe and focused place to learn."
        crumbs={[{ href: "/student-life", label: "Student Life" }, { label: "Rules & Regulations" }]}
      />

      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <p className="max-w-3xl leading-relaxed text-primary/80">
          Good conduct is treated as seriously as good grades. These are the
          everyday expectations placed on every student — they exist so that
          every child can learn, and every teacher can teach, without
          distraction.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {groups.map((g) => (
            <section key={g.title} className="card">
              <h2 className="text-lg font-bold text-primary">{g.title}</h2>
              <ul className="mt-3 space-y-2">
                {g.points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2 text-sm leading-relaxed text-primary/70"
                  >
                    <span aria-hidden="true" className="mt-0.5 shrink-0 text-accent">
                      •
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="card mt-10">
          <h2 className="text-lg font-bold text-primary">
            The full student handbook
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-primary/70">
            This page summarises the school&apos;s expectations. The full student
            handbook, with complete details, is available from the school
            office and through the Downloads library.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/downloads" className="btn-outline">
              Downloads Library
            </Link>
            <Link href="/contact" className="btn-outline">
              Contact the School
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

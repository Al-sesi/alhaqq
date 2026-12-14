import { getAcademicSessions } from "@/lib/academic";
import { termLabel } from "@/lib/results";
import { formatDate } from "@/lib/utils";
import {
  createAcademicSession,
  saveAcademicTerm,
  deleteAcademicTerm,
  setCurrentAcademicSession,
  deleteAcademicSession,
  promoteStudentsNow,
} from "@/app/admin/academic-actions";
import {
  NewSessionForm,
  TermForm,
  DeleteTermButton,
  SessionButtons,
  PromoteButton,
} from "./CalendarForms";

export const dynamic = "force-dynamic";

export default async function AdminAcademicCalendarPage() {
  const sessions = await getAcademicSessions();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Academic sessions</h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            Set each session&apos;s dates once. When a session becomes current and its first
            day arrives, every active student moves up one class automatically — Basic 1 to
            Basic 2, JSS 3 to SS 1, and SS 3 graduates. Teachers keep their classes until you
            reassign them.
          </p>
        </div>
        <PromoteButton action={promoteStudentsNow} />
      </div>

      <div className="mt-5 rounded-2xl bg-secondary-light px-4 py-3 text-sm text-primary/80">
        <p>
          <strong className="text-primary">How promotion runs:</strong> the first time anyone
          opens the admin or a parent/teacher/student dashboard after the session starts, the
          students are moved up. You can also run it now with the button above. Running it
          twice never moves anyone twice.
        </p>
      </div>

      <NewSessionForm action={createAcademicSession} />

      {sessions.length === 0 ? (
        <div className="card mt-6 text-center">
          <p className="font-heading text-lg font-bold text-primary">No sessions yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            Add the session the school is running now, set its first and last day, and tick
            &ldquo;Make this the current session&rdquo;. Then add each term&apos;s start and end
            dates. They appear on the public calendar immediately.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {sessions.map((session) => {
            const termsSet = session.terms.map((t) => t.term);
            return (
              <li key={session.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-xl font-bold text-primary">
                        {session.name}
                      </h2>
                      {session.is_current ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-green-800">
                          Current
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-primary/60">
                      {formatDate(session.start_date)} – {formatDate(session.end_date)}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary/60">
                    {session.terms.length} of 3 terms dated
                  </span>
                </div>

                <dl className="mt-4 grid gap-2 sm:grid-cols-3">
                  {session.terms.length === 0 ? (
                    <p className="text-sm text-amber-700 sm:col-span-3">
                      No term dates yet. Parents and visitors only see term dates once they
                      are added below.
                    </p>
                  ) : (
                    session.terms.map((term) => (
                      <div
                        key={term.id}
                        className="rounded-xl bg-secondary-light px-3 py-2.5 text-sm"
                      >
                        <dt className="text-[10px] font-bold uppercase tracking-wide text-primary/50">
                          {termLabel(term.term)}
                        </dt>
                        <dd className="mt-1 font-semibold text-primary">
                          {formatDate(term.start_date)} – {formatDate(term.end_date)}
                        </dd>
                        <dd className="mt-1 text-right">
                          <DeleteTermButton
                            sessionId={session.id}
                            termId={term.id}
                            label={`${session.name} ${termLabel(term.term)}`}
                            action={deleteAcademicTerm}
                          />
                        </dd>
                      </div>
                    ))
                  )}
                </dl>

                <TermForm
                  sessionId={session.id}
                  termsSet={termsSet}
                  action={saveAcademicTerm}
                />

                <SessionButtons
                  sessionId={session.id}
                  sessionName={session.name}
                  isCurrent={session.is_current}
                  setCurrentAction={setCurrentAcademicSession}
                  deleteAction={deleteAcademicSession}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

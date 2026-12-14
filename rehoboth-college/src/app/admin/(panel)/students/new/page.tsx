import Link from "next/link";
import { StudentForm } from "../StudentForm";
import { saveStudent } from "@/app/admin/portal-actions";

export const metadata = { title: "Add student" };

export default function NewStudentPage() {
  return (
    <div>
      <Link href="/admin/students" className="text-sm font-medium text-accent hover:underline">
        ← Students
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-primary">Add a student</h1>
      <p className="mt-1 max-w-2xl text-sm text-primary/60">
        The name and class are all you need to start. Leave the admission number blank and
        the system creates a unique one — you can add the photo and portal PIN on the
        student&apos;s page after saving.
      </p>
      <div className="mt-6">
        <StudentForm action={saveStudent} />
      </div>
    </div>
  );
}

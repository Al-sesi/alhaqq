import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * The teacher sign-in page is no longer shown on the public website.
 * Teachers and administrators sign in through the staff sign-in page.
 */
export default function TeacherLoginPage() {
  redirect("/admin/login");
}

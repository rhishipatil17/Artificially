import { requireUser } from "@/lib/session";

// Every /dashboard page requires a signed-in user.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="mx-auto max-w-5xl px-4 py-10">{children}</div>;
}

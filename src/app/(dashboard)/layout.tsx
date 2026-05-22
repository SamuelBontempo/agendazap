import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/actions/profile";
import { ensureDefaultAvailability } from "@/lib/actions/availability";
import { Sidebar } from "@/components/dashboard/sidebar";
import { MobileNav } from "@/components/dashboard/mobile-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  await ensureDefaultAvailability();

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:block">
        <Sidebar profile={profile} />
      </div>
      <div className="flex flex-1 flex-col">
        <MobileNav profile={profile} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

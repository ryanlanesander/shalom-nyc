import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSchedule } from "@/components/admin/AdminSchedule";
import { LoginForm } from "@/components/admin/LoginForm";
import { normalizeDate, normalizeView } from "@/lib/view";
import { currentUser } from "@/lib/auth";
import { listAllEvents, listPeople } from "@/lib/db";
import { todayISO } from "@/lib/dates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await currentUser();
  const today = todayISO();

  if (!user) {
    return (
      <div className="min-h-screen">
        <AdminHeader />
        <LoginForm />
      </div>
    );
  }

  const params = await searchParams;
  const view = normalizeView(typeof params.view === "string" ? params.view : undefined);
  const date = normalizeDate(typeof params.date === "string" ? params.date : undefined, today);

  return (
    <AdminSchedule
      user={user}
      events={listAllEvents()}
      people={listPeople()}
      initialView={view}
      initialDate={date}
      today={today}
    />
  );
}

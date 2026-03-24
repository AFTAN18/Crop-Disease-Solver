import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getScanHistory } from "@/lib/api";
import { DashboardClient } from "./dashboard-client";

export const metadata = {
  title: "Dashboard — CropGuard AI",
  description: "View your crop disease scan history and results",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const scans = await getScanHistory(user.id);

  return <DashboardClient scans={scans} user={user} />;
}

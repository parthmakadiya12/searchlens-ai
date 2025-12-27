import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/dashboard/nav";
import { Footer } from "@/components/footer";
import { TrialBanner } from "@/components/dashboard/trial-banner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <DashboardNav user={session.user} />
      <main className="container mx-auto px-4 py-8 flex-1">
        <TrialBanner />
        {children}
      </main>
      <Footer />
    </div>
  );
}

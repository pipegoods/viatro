import { AppSidebar } from "@/components/viatro/app-sidebar";
import { AppFooter } from "@/components/viatro/app-footer";
import { DashboardHeader } from "@/components/viatro/dashboard-header";
import { Toaster } from "sonner";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">
            {children}
            <AppFooter />
          </div>
        </main>
      </div>
      <Toaster richColors closeButton position="bottom-right" />
    </div>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAdminRoleFromCookies } from "@/lib/auth";
import { getSiteSettingsAsync } from "@/lib/db";
import {
  evaluateEventWindow,
  getParticipantPortalConfigAsync,
  getParticipantPortalEnvOverrides,
  toIstDatetimeLocalValue,
} from "@/lib/participant-portal-config";
import { AdminHeader } from "@/components/admin/admin-header";
import { SiteSettingsEditor } from "@/components/admin/site-settings-editor";
import { AdminPageSkeleton } from "@/components/skeletons/admin-skeletons";

export const metadata = {
  title: "Site & Team CMS · Admin Console",
};

async function AdminSiteSettingsContent() {
  await connection();

  const role = await getAdminRoleFromCookies();
  if (!role) {
    redirect("/admin");
  }
  if (role !== "admin") {
    redirect("/admin/console");
  }

  const [settings, portalConfig] = await Promise.all([
    getSiteSettingsAsync(),
    getParticipantPortalConfigAsync(),
  ]);
  const portalEvaluation = evaluateEventWindow(portalConfig);
  const portalEnvOverrides = getParticipantPortalEnvOverrides();

  return (
    <div className="min-h-screen bg-surface-container-low flex flex-col">
      <AdminHeader currentTab="settings" initialRole={role} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        <SiteSettingsEditor
          initialSettings={settings}
          participantPortal={{
            config: portalConfig,
            evaluation: portalEvaluation,
            opensAtLocal: toIstDatetimeLocalValue(portalConfig.opensAt),
            closesAtLocal: toIstDatetimeLocalValue(portalConfig.closesAt),
            envOverrides: portalEnvOverrides,
          }}
        />
      </main>
    </div>
  );
}

export default function AdminSiteSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton label="Loading Site & Team CMS…" />}>
      <AdminSiteSettingsContent />
    </Suspense>
  );
}

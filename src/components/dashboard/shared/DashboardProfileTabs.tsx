import { Bell, Lock, UserRound } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardEmptyState from "./DashboardEmptyState";
import DashboardPageHeader from "./DashboardPageHeader";
import { getDashboardConfig } from "@/config/dashboard";
import type { DashboardRole } from "@/types/dashboard/shared.types";

/**
 * Shared Profile / Security / Notifications scaffold used by all three
 * role profile pages. Field editing arrives with the account settings
 * functionality — nothing is prefilled with mock data here.
 */
export default function DashboardProfileTabs({ role }: { role: DashboardRole }) {
  const config = getDashboardConfig(role);

  return (
    <div className="space-y-6 pb-4">
      <DashboardPageHeader
        title="Profile Settings"
        description={`Manage your ${config.label.toLowerCase()} account details, security and notifications.`}
      />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile" className="gap-2">
            <UserRound className="size-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Lock className="size-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="size-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <DashboardEmptyState
            icon={UserRound}
            title="Profile details"
            description="Name, email and avatar editing will appear here once account settings are connected to the session."
            className="bg-white"
          />
        </TabsContent>

        <TabsContent value="security">
          <DashboardEmptyState
            icon={Lock}
            title="Security settings"
            description="Password change, two-factor authentication and active sessions will be managed here."
            className="bg-white"
          />
        </TabsContent>

        <TabsContent value="notifications">
          <DashboardEmptyState
            icon={Bell}
            title="Notification preferences"
            description="Choose which email and in-app notifications you receive from CareSync."
            className="bg-white"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

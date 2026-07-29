import { Link } from "react-router-dom";
import { PageHeader, Panel, Btn, Avatar, Badge } from "@/components/page";
import { Timeline, Comments, AttachmentsPanel, QuickPreviewDrawer, FilterBuilder, SavedViews, WorkflowSteps, EmptyState } from "@/components/enterprise";
import {
  Activity,
  CheckCircle2,
  FileText,
  MessageSquare,
  ShieldCheck,
  UserPlus,
  Upload,
  Eye,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";

export default function ActivityPage() {
  const [view, setView] = useState("all");
  const [preview, setPreview] = useState<null | { title: string; subtitle: string }>(null);

  const events = [
    { id: "1", icon: CheckCircle2, tone: "success" as const, actor: "Rohan Mehta", action: "closed task", target: "T-8402 File response brief", at: "2 min ago" },
    { id: "2", icon: MessageSquare, tone: "primary" as const, actor: "Anika Rao", action: "commented on", target: "CS-2041 Kaur v. Meridian", description: "@Priya please confirm exhibits list before EOD.", at: "14 min ago" },
    { id: "3", icon: Upload, tone: "info" as const, actor: "Priya Sharma", action: "uploaded", target: "Motion_to_Dismiss_v4.docx", at: "38 min ago" },
    { id: "4", icon: ShieldCheck, tone: "warning" as const, actor: "System", action: "flagged SLA breach on ticket", target: "TCK-1204", at: "1 hr ago" },
    { id: "5", icon: UserPlus, tone: "neutral" as const, actor: "Admin", action: "added employee", target: "Neelam Iyer · Paralegal", at: "3 hr ago" },
    { id: "6", icon: FileText, tone: "info" as const, actor: "Rohan Mehta", action: "approved document", target: "Aeon_NDA_final.pdf", at: "yesterday" },
  ];

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Activity"
        description="Firm-wide feed of tasks, mentions, uploads and approvals."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Activity" }]}
        meta={<Badge tone="primary">Live</Badge>}
        actions={
          <>
            <Btn variant="outline"><ExternalLink className="h-3.5 w-3.5" /> Subscribe</Btn>
            <Btn variant="primary"><Eye className="h-3.5 w-3.5" /> Mark all read</Btn>
          </>
        }
      />
      <div className="border-b border-border bg-surface/40 px-4 py-3">
        <SavedViews
          active={view}
          onSelect={setView}
          views={[
            { key: "all", label: "All activity", count: 128 },
            { key: "mentions", label: "Mentions", count: 12 },
            { key: "mine", label: "By me", count: 34 },
            { key: "cases", label: "Cases", count: 62 },
            { key: "docs", label: "Documents", count: 24 },
            { key: "audit", label: "Governance", count: 6 },
          ]}
        />
        <div className="mt-3">
          <FilterBuilder fields={["User", "Department", "Module", "Date", "Severity"]} />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 overflow-hidden p-4 lg:grid-cols-[1fr_380px]">
        <div className="min-h-0 overflow-y-auto">
          <Panel title="Activity feed">
            <div className="p-4">
              <Timeline events={events} />
            </div>
          </Panel>

          <div className="mt-4">
            <Panel title="Live conversation">
              <div className="h-[520px]">
                <Comments
                  initial={[
                    { id: "c1", author: "Anika Rao", role: "Associate", at: "2h ago", body: "Uploaded revised NDA — please review before we send to counterparty.", attachments: [{ name: "NDA_v4.docx", size: "212 KB" }], pinned: true },
                    { id: "c2", author: "Rohan Mehta", role: "Partner", at: "1h ago", body: "Looks good. One minor comment on clause 7.", replies: [{ id: "c2r1", author: "Anika Rao", role: "Associate", at: "58m ago", body: "Fixed and re-uploaded as v5." }] },
                    { id: "c3", author: "Priya Sharma", role: "Senior Lawyer", at: "30m ago", body: "Approved.", resolved: true },
                  ]}
                />
              </div>
            </Panel>
          </div>
        </div>

        <div className="space-y-4">
          <Panel title="Attachments in play">
            <div className="p-3">
              <AttachmentsPanel
                initial={[
                  { id: "a1", name: "NDA_v5.docx", size: "218 KB", uploader: "Anika Rao", uploadedAt: "58m ago", version: 5, type: "docx" },
                  { id: "a2", name: "Exhibits_A_to_F.pdf", size: "3.4 MB", uploader: "Priya Sharma", uploadedAt: "yesterday", version: 2, type: "pdf" },
                  { id: "a3", name: "Site_photo.jpg", size: "1.1 MB", uploader: "Field team", uploadedAt: "2 days ago", version: 1, type: "image" },
                ]}
              />
            </div>
          </Panel>

          <Panel title="Case workflow">
            <div className="p-3">
              <WorkflowSteps
                steps={["Created", "Assigned", "Review", "In progress", "Completed", "Archived"]}
                current={3}
              />
            </div>
          </Panel>

          <Panel title="Quick preview">
            <div className="p-3">
              <button
                onClick={() => setPreview({ title: "CS-2041 · Kaur v. Meridian Holdings", subtitle: "Litigation · Priya Sharma · Mumbai" })}
                className="flex w-full items-center gap-2.5 rounded-md border border-border bg-background px-3 py-2 text-left hover:border-border-strong"
              >
                <Avatar name="Kaur Meridian" size={28} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium">CS-2041 Kaur v. Meridian</div>
                  <div className="text-[11.5px] text-muted-foreground">Open quick preview drawer</div>
                </div>
                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <Link to="/cases" className="mt-2 block text-center text-[11.5px] text-primary hover:underline">
                Browse all cases →
              </Link>
            </div>
          </Panel>
        </div>
      </div>

      <QuickPreviewDrawer
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.title ?? ""}
        subtitle={preview?.subtitle}
        status={<Badge tone="warning">In progress</Badge>}
        tabs={[
          { key: "overview", label: "Overview" },
          { key: "activity", label: "Activity" },
          { key: "docs", label: "Documents" },
          { key: "team", label: "Team" },
        ]}
        actions={<Btn variant="primary">Open full page</Btn>}
      >
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-2 text-[12.5px]">
            <dt className="text-muted-foreground">Client</dt><dd>Meridian Holdings</dd>
            <dt className="text-muted-foreground">Court</dt><dd>Bombay High Court</dd>
            <dt className="text-muted-foreground">Next hearing</dt><dd className="font-mono">2026-07-24 11:00</dd>
            <dt className="text-muted-foreground">Assigned</dt><dd>Priya Sharma, Anika Rao</dd>
          </dl>
          <Timeline
            events={[
              { id: "e1", icon: MessageSquare, tone: "primary", actor: "Anika", action: "commented", at: "14m ago", description: "Please confirm exhibits list." },
              { id: "e2", icon: Upload, tone: "info", actor: "Priya", action: "uploaded", target: "Motion v4", at: "38m ago" },
              { id: "e3", icon: CheckCircle2, tone: "success", actor: "Rohan", action: "closed task", target: "File response brief", at: "2h ago" },
            ]}
          />
        </div>
      </QuickPreviewDrawer>

      <div className="hidden"><EmptyState title="empty" icon={Activity} /></div>
    </div>
  );
}

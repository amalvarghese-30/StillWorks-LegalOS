// src/routes/clients.$id.tsx
import { useParams, useNavigate } from "react-router-dom";
import {
  Building2, Mail, Phone, Plus, Edit, Archive, Trash2,
  RefreshCw, AlertCircle, Users, FileText, Calendar,
  CreditCard, MessageSquare, History, Download
} from "lucide-react";
import { useState } from "react";
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";
import { CollabAvatars, CollabBadge, LastUpdated, LiveBadge, RecordLockBanner } from "@/components/collab";
import { useClients } from "@/lib/clients";
import { useAuth } from "@/lib/auth";
import { Skeleton, EmptyState, ConfirmDialog, pushToast } from "@/components/enterprise";
import { Link } from "react-router-dom";

export default function ClientDetail() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const { getClient, updateClient, archiveClient, deleteClient, refresh } = useClients();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => Promise<void>;
  } | null>(null);

  const client = getClient(id);
  const [selectedTab, setSelectedTab] = useState("overview");

  const handleArchive = async () => {
    setConfirmDialog({
      open: true,
      title: "Archive client",
      description: "This client will be archived. You can restore it later from the Archived tab.",
      action: async () => {
        await archiveClient(id);
        pushToast({ tone: "success", title: "Client archived" });
        setConfirmDialog(null);
        navigate("/clients");
      },
    });
  };

  const handleDelete = async () => {
    setConfirmDialog({
      open: true,
      title: "Delete client",
      description: "This action cannot be undone. All related matters and documents will also be deleted.",
      action: async () => {
        await deleteClient(id);
        pushToast({ tone: "success", title: "Client deleted" });
        setConfirmDialog(null);
        navigate("/clients");
      },
    });
  };

  const handleRefresh = async () => {
    setLoading(true);
    await refresh();
    setLoading(false);
  };

  if (!client) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-warning mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Client not found</h3>
          <p className="text-muted-foreground mb-4">The client you're looking for doesn't exist or has been archived.</p>
          <Link to="/clients">
            <Btn variant="primary">Back to clients</Btn>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Practice" },
          { label: "Clients", to: "/clients" },
          { label: client.id },
        ]}
        title={client.name}
        meta={
          <>
            <span className="font-mono text-[12px] text-muted-foreground">{client.id}</span>
            <Badge tone={client.status === "active" ? "success" : client.status === "archived" ? "neutral" : "warning"}>
              {client.status}
            </Badge>
            <Badge tone={client.type === "corporate" ? "info" : "neutral"}>
              {client.type}
            </Badge>
            <CollabBadge entityId={id} />
            <LiveBadge label="CLIENT LIVE" />
          </>
        }
        description={`${client.type.charAt(0).toUpperCase() + client.type.slice(1)} · Since ${client.relSince} · Owner: ${client.owner}`}
        actions={
          <>
            <Btn variant="default" onClick={handleRefresh} disabled={loading}>
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </Btn>
            <Btn variant="default">
              <Mail className="h-3.5 w-3.5" />Email
            </Btn>
            <Btn variant="default">
              <Phone className="h-3.5 w-3.5" />Call
            </Btn>
            <Link to={`/clients/${id}/edit`}>
              <Btn variant="default">
                <Edit className="h-3.5 w-3.5" />Edit
              </Btn>
            </Link>
            {client.status !== "archived" && (
              <Btn variant="default" onClick={handleArchive}>
                <Archive className="h-3.5 w-3.5" />Archive
              </Btn>
            )}
            {client.status === "archived" && (
              <Btn variant="outline" onClick={handleDelete}>
                <Trash2 className="h-3.5 w-3.5 text-destructive" />Delete
              </Btn>
            )}
            <Link to="/cases/new">
              <Btn variant="primary">
                <Plus className="h-3.5 w-3.5" />New matter
              </Btn>
            </Link>
          </>
        }
        tabs={
          <Tabs
            active={selectedTab}
            onTabChange={setSelectedTab}
            items={[
              { key: "overview", label: "Overview" },
              { key: "matters", label: "Matters", count: client.matters },
              { key: "contacts", label: "Contacts", count: client.contacts.length },
              { key: "documents", label: "Documents", count: 0 },
              { key: "billing", label: "Billing" },
              { key: "activity", label: "Activity" },
            ]}
          />
        }
      />
      <RecordLockBanner entityId={id} />
      <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-1.5">
        <LastUpdated entityId={id} />
        <span className="text-muted-foreground">·</span>
        <Badge tone={client.risk === "Low" ? "success" : client.risk === "Med" ? "warning" : "danger"}>
          Risk: {client.risk}
        </Badge>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <div className="col-span-8 flex flex-col gap-4">
          <Panel title="Company snapshot">
            <div className="grid grid-cols-4 gap-px bg-border">
              <Meta label="Legal name" value={client.name} />
              <Meta label="Type" value={client.type} />
              <Meta label="Industry" value={client.industry || "—"} />
              <Meta label="Matters" value={String(client.matters)} />
              <Meta label="WIP" value={client.wip} />
              <Meta label="Relationship since" value={client.relSince} />
              <Meta label="Owner" value={client.owner} />
              <Meta label="Risk rating" value={client.risk} />
            </div>
            {client.tags && client.tags.length > 0 && (
              <div className="border-t border-border p-3 flex flex-wrap gap-1.5">
                {client.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">{tag}</Badge>
                ))}
              </div>
            )}
            {client.notes && (
              <div className="border-t border-border p-3 text-[13px] leading-relaxed text-muted-foreground">
                {client.notes}
              </div>
            )}
          </Panel>

          <Panel title="Active matters" action={<Btn variant="ghost" size="sm">All</Btn>}>
            <ul className="divide-y divide-border">
              {Array.from({ length: Math.min(client.matters, 3) }).map((_, i) => (
                <li key={i} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium">
                      Matter {String.fromCharCode(65 + i)} · {client.name}
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">Active · {client.owner}</div>
                  </div>
                  <span className="font-mono text-[12px] text-muted-foreground">₹{(Math.random() * 50 + 10).toFixed(1)}L</span>
                </li>
              ))}
              {client.matters === 0 && (
                <li className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                  No matters yet. <Link to="/cases/new" className="text-primary hover:underline">Create one</Link>
                </li>
              )}
            </ul>
          </Panel>

          <Panel title="Contacts">
            <ul className="divide-y divide-border">
              {client.contacts.map((contact) => (
                <li key={contact.id} className="flex items-center gap-2.5 px-3 py-2.5">
                  <Avatar name={contact.name} size={26} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-[12.5px] font-medium">
                      {contact.name}
                      {contact.isPrimary && <Badge tone="primary" className="ml-2">Primary</Badge>}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {contact.role} · {contact.email} · {contact.phone}
                    </div>
                  </div>
                  <Btn variant="ghost" size="sm">
                    <Mail className="h-3.5 w-3.5" />
                  </Btn>
                  <Btn variant="ghost" size="sm">
                    <Phone className="h-3.5 w-3.5" />
                  </Btn>
                </li>
              ))}
              {client.contacts.length === 0 && (
                <li className="px-3 py-6 text-center text-[12px] text-muted-foreground">
                  No contacts added yet.
                </li>
              )}
            </ul>
          </Panel>
        </div>

        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="Addresses">
            <div className="space-y-3 p-3 text-[12.5px]">
              <div>
                <div className="flex items-center gap-2 font-medium">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  Registered office
                </div>
                <div className="mt-1 leading-relaxed text-muted-foreground">
                  {client.address.line1}
                  {client.address.line2 && <>, {client.address.line2}</>}
                  <br />
                  {client.address.city}, {client.address.state} {client.address.pinCode}
                  <br />
                  {client.address.country}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Tax & compliance">
            <div className="space-y-2 p-3 text-[12.5px]">
              <TaxRow label="PAN" value={client.taxInfo.pan || "—"} />
              <TaxRow label="GST" value={client.taxInfo.gst || "—"} />
              <TaxRow label="CIN" value={client.taxInfo.cin || "—"} />
              <TaxRow
                label="Incorporation"
                value={client.taxInfo.incorporationDate
                  ? new Date(client.taxInfo.incorporationDate).toLocaleDateString()
                  : "—"
                }
              />
            </div>
          </Panel>

          <Panel title="Quick actions">
            <div className="grid grid-cols-2 gap-2 p-3">
              <QuickAction icon={Plus} label="New matter" to="/cases/new" />
              <QuickAction icon={FileText} label="Upload doc" to="/documents" />
              <QuickAction icon={Calendar} label="Schedule" to="/calendar" />
              <QuickAction icon={MessageSquare} label="Message" to="/chat" />
              <QuickAction icon={CreditCard} label="Invoice" to="#" disabled />
              <QuickAction icon={History} label="Activity" to="/activity" />
            </div>
          </Panel>
        </aside>
      </div>

      {/* Confirm Dialog */}
      {confirmDialog && (
        <ConfirmDialog
          open={confirmDialog.open}
          onClose={() => setConfirmDialog(null)}
          onConfirm={confirmDialog.action}
          title={confirmDialog.title}
          description={confirmDialog.description}
          confirmLabel="Confirm"
        />
      )}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface px-3 py-2.5">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-[13px] font-medium">{value}</div>
    </div>
  );
}

function TaxRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-[12px]">{value}</span>
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  to,
  disabled
}: {
  icon: any;
  label: string;
  to: string;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <button
        disabled
        className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-surface p-2 text-[10.5px] text-muted-foreground opacity-50 cursor-not-allowed"
      >
        <Icon className="h-4 w-4" />
        {label}
      </button>
    );
  }
  return (
    <Link to={to} className="flex flex-col items-center justify-center gap-1 rounded-lg border border-border bg-surface p-2 text-[10.5px] text-foreground hover:bg-accent hover:border-foreground transition-colors">
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}
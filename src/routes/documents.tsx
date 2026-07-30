import {
  ChevronRight,
  ChevronLeft,
  File,
  FileText,
  Folder,
  FolderOpen,
  Download,
  History,
  Lock,
  Plus,
  Search,
  Share2,
  Upload,
  Users,
  PanelRight,
  PanelLeft,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Avatar, Badge, Btn, PageHeader, Panel } from "@/components/page";
import { useDB } from "@/lib/db";
import { Document } from "@/lib/db/types";

const TREE = [
  {
    label: "Matters", open: true, count: 0, children: [
      {
        label: "CS-2041 · Kaur v. Meridian", open: true, count: 0, children: [
          { label: "01 Pleadings", count: 0 },
          { label: "02 Discovery", count: 0, active: true },
          { label: "03 Correspondence", count: 0 },
          { label: "04 Evidence", count: 0 },
        ]
      },
      { label: "CS-2118 · Aeon Labs", count: 0 },
      { label: "CS-2087 · Northwind", count: 0 },
      { label: "CS-1998 · State v. Ramanathan", count: 0 },
    ]
  },
  { label: "Precedents", count: 0 },
  { label: "Templates", count: 0 },
  { label: "Firm library", count: 0 },
];

// Helper function to convert a DB document record to a UI document object
function mapDbDocumentToUi(dbDoc: Document) {
  const sizeInBytes = dbDoc.size;
  let sizeDisplay = "";
  if (sizeInBytes >= 1024 * 1024) {
    sizeDisplay = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
  } else if (sizeInBytes >= 1024) {
    sizeDisplay = `${(sizeInBytes / 1024).toFixed(1)} KB`;
  } else {
    sizeDisplay = `${sizeInBytes} B`;
  }

  return {
    ...dbDoc,
    size: sizeDisplay,
  };
}

export default function Documents() {
  const { sqlite } = useDB();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [treeData, setTreeData] = useState(typeof TREE !== "undefined" ? JSON.parse(JSON.stringify(TREE)) : TREE);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Collapsible panel states
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Load documents from database on initial render
  useEffect(() => {
    loadDocuments();
  }, [sqlite]);

  const loadDocuments = useCallback(async () => {
    if (!sqlite) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const dbDocuments = sqlite.findAllDocuments();

      if (dbDocuments.length > 0) {
        const uiDocuments = dbDocuments.map(mapDbDocumentToUi);
        setDocuments(uiDocuments);
        updateTreeCounts(uiDocuments);
      } else {
        const initialDocuments: any[] = [
          {
            id: "D-001",
            name: "Motion_to_Dismiss_v4.docx",
            type: "Draft",
            size: 251904,
            v: 4,
            owner: "Rohan Mehta",
            modified: "Today, 14:22",
            perm: "Team",
            caseId: "CS-2041",
            uploadedBy: "Rohan Mehta",
            uploadedAt: new Date().toISOString(),
            url: "/documents/D-001",
            tags: ["pleading", "motion"],
          },
          {
            id: "D-002",
            name: "Discovery_Response_Set2.pdf",
            type: "Filed",
            size: 1468006,
            v: 1,
            owner: "Priya Sharma",
            modified: "3 days ago",
            perm: "Team",
            caseId: "CS-2041",
            uploadedBy: "Priya Sharma",
            uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            url: "/documents/D-002",
            tags: ["discovery", "response"],
          },
          {
            id: "D-003",
            name: "SPA_annotated.pdf",
            type: "Annotated",
            size: 933888,
            v: 2,
            owner: "Anika Rao",
            modified: "1 week ago",
            perm: "Restricted",
            caseId: "CS-2118",
            uploadedBy: "Anika Rao",
            uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            url: "/documents/D-003",
            tags: ["spa", "annotation"],
          },
          {
            id: "D-004",
            name: "Client_witness_statement.docx",
            type: "Draft",
            size: 131072,
            v: 3,
            owner: "Meera Nair",
            modified: "2 weeks ago",
            perm: "Team",
            caseId: "CS-1998",
            uploadedBy: "Meera Nair",
            uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
            url: "/documents/D-004",
            tags: ["witness", "statement"],
          },
          {
            id: "D-005",
            name: "Expert_report_outline.docx",
            type: "Draft",
            size: 65536,
            v: 1,
            owner: "Priya Sharma",
            modified: "3 weeks ago",
            perm: "Team",
            caseId: "CS-2041",
            uploadedBy: "Priya Sharma",
            uploadedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
            url: "/documents/D-005",
            tags: ["expert", "report"],
          },
          {
            id: "D-006",
            name: "Interrogatories_original.pdf",
            type: "Received",
            size: 2202009,
            v: 1,
            owner: "System",
            perm: "Team",
            caseId: "CS-2041",
            uploadedBy: "System",
            uploadedAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
            url: "/documents/D-006",
            tags: ["interrogatories", "discovery"],
          },
        ];

        setDocuments(initialDocuments.map(mapDbDocumentToUi));
        updateTreeCounts(initialDocuments.map(mapDbDocumentToUi));

        initialDocuments.forEach((doc) => {
          sqlite.createDocument(doc);
        });
      }
    } catch (err) {
      setError("Failed to load documents");
      console.error("Error loading documents:", err);

      const fallbackDocuments: any[] = [
        {
          id: "D-001",
          name: "Motion_to_Dismiss_v4.docx",
          type: "Draft",
          size: 251904,
          v: 4,
          owner: "Rohan Mehta",
          modified: "Today, 14:22",
          perm: "Team",
          caseId: "CS-2041",
          uploadedBy: "Rohan Mehta",
          uploadedAt: new Date().toISOString(),
          url: "/documents/D-001",
          tags: ["pleading", "motion"],
        },
        {
          id: "D-002",
          name: "Discovery_Response_Set2.pdf",
          type: "Filed",
          size: 1468006,
          v: 1,
          owner: "Priya Sharma",
          modified: "3 days ago",
          perm: "Team",
          caseId: "CS-2041",
          uploadedBy: "Priya Sharma",
          uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          url: "/documents/D-002",
          tags: ["discovery", "response"],
        },
        {
          id: "D-003",
          name: "SPA_annotated.pdf",
          type: "Annotated",
          size: 933888,
          v: 2,
          owner: "Anika Rao",
          modified: "1 week ago",
          perm: "Restricted",
          caseId: "CS-2118",
          uploadedBy: "Anika Rao",
          uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          url: "/documents/D-003",
          tags: ["spa", "annotation"],
        },
        {
          id: "D-004",
          name: "Client_witness_statement.docx",
          type: "Draft",
          size: 131072,
          v: 3,
          owner: "Meera Nair",
          modified: "2 weeks ago",
          perm: "Team",
          caseId: "CS-1998",
          uploadedBy: "Meera Nair",
          uploadedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          url: "/documents/D-004",
          tags: ["witness", "statement"],
        },
        {
          id: "D-005",
          name: "Expert_report_outline.docx",
          type: "Draft",
          size: 65536,
          v: 1,
          owner: "Priya Sharma",
          modified: "3 weeks ago",
          perm: "Team",
          caseId: "CS-2041",
          uploadedBy: "Priya Sharma",
          uploadedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
          url: "/documents/D-005",
          tags: ["expert", "report"],
        },
        {
          id: "D-006",
          name: "Interrogatories_original.pdf",
          type: "Received",
          size: 2202009,
          v: 1,
          owner: "System",
          perm: "Team",
          caseId: "CS-2041",
          uploadedBy: "System",
          uploadedAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
          url: "/documents/D-006",
          tags: ["interrogatories", "discovery"],
        },
      ];

      setDocuments(fallbackDocuments.map(mapDbDocumentToUi));
      updateTreeCounts(fallbackDocuments.map(mapDbDocumentToUi));
    } finally {
      setLoading(false);
    }
  }, [sqlite]);

  const updateTreeCounts = (docs: Document[]) => {
    const newTree = JSON.parse(JSON.stringify(TREE));
    const countsByCaseId: Record<string, number> = {};
    docs.forEach(doc => {
      const caseId = doc.caseId || "unknown";
      countsByCaseId[caseId] = (countsByCaseId[caseId] || 0) + 1;
    });

    newTree[0].count = docs.reduce((sum, doc) => {
      const caseId = doc.caseId;
      if (caseId === "CS-2041" || caseId === "CS-2118" ||
        caseId === "CS-2087" || caseId === "CS-1998") {
        return sum + 1;
      }
      return sum;
    }, 0);

    newTree[0].children[0].count = countsByCaseId["CS-2041"] || 0;
    newTree[0].children[1].count = countsByCaseId["CS-2118"] || 0;
    newTree[0].children[2].count = countsByCaseId["CS-2087"] || 0;
    newTree[0].children[3].count = countsByCaseId["CS-1998"] || 0;

    const cs2041Docs = docs.filter(doc => doc.caseId === "CS-2041");
    newTree[0].children[0].children[0].count = cs2041Docs.filter(doc =>
      doc.type === "Draft" || doc.type === "Received"
    ).length;
    newTree[0].children[0].children[1].count = cs2041Docs.filter(doc =>
      doc.type === "Filed"
    ).length;
    newTree[0].children[0].children[2].count = cs2041Docs.filter(doc =>
      false
    ).length;
    newTree[0].children[0].children[3].count = cs2041Docs.filter(doc =>
      doc.type === "Annotated" || doc.type === "Received"
    ).length;

    newTree[1].count = docs.filter(doc =>
      !doc.caseId ||
      doc.caseId === "" ||
      !["CS-2041", "CS-2118", "CS-2087", "CS-1998"].includes(doc.caseId)
    ).length;

    const precedentCount = newTree[1].count;
    newTree[1].count = Math.floor(precedentCount / 2);
    newTree[2].count = Math.ceil(precedentCount / 2);

    const categorizedCount =
      newTree[0].count +
      newTree[1].count +
      newTree[2].count;
    newTree[3].count = docs.length - categorizedCount;

    setTreeData(newTree);
  };

  useEffect(() => {
    if (!loading && documents.length > 0) {
      try {
        // No-op for now
      } catch (err) {
        console.warn("Failed to persist documents:", err);
      }
    }
  }, [documents, loading, sqlite]);

  // Calculate total storage
  const totalStorage = documents.reduce((sum, doc) => {
    const sizeStr = doc.size;
    if (sizeStr.endsWith('GB')) return parseFloat(sizeStr) * 1024 * 1024 * 1024;
    if (sizeStr.endsWith('MB')) return parseFloat(sizeStr) * 1024 * 1024;
    if (sizeStr.endsWith('KB')) return parseFloat(sizeStr) * 1024;
    if (sizeStr.endsWith('B')) return parseFloat(sizeStr);
    return 0;
  }, 0);

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Practice" }, { label: "Documents" }]}
        title="Documents"
        description={`${documents.length.toLocaleString()} documents · ${(totalStorage / (1024 * 1024 * 1024)).toFixed(1)} TB used of 5 TB`}
        actions={
          <div className="flex items-center gap-2">
            <Btn variant="ghost" size="sm" onClick={() => setLeftCollapsed(!leftCollapsed)} title="Toggle folder panel">
              <PanelLeft className="h-4 w-4" />
            </Btn>
            <Btn variant="ghost" size="sm" onClick={() => setRightCollapsed(!rightCollapsed)} title="Toggle preview panel">
              <PanelRight className="h-4 w-4" />
            </Btn>
            <Btn variant="default"><Plus className="h-3.5 w-3.5" />New folder</Btn>
            <Btn variant="primary"><Upload className="h-3.5 w-3.5" />Upload</Btn>
          </div>
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden relative">
        {/* Left Panel - Folder Tree (Collapsible) */}
        {!leftCollapsed && (
          <aside className="col-span-3 flex min-h-0 flex-col border-r border-border bg-surface-2/40 relative">
            <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-border px-3">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input placeholder="Filter folders…" className="w-full bg-transparent text-[12.5px] focus:outline-none" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2 text-[12.5px]">
              <TreeNode nodes={treeData} depth={0} />
            </div>
            {/* Collapse button */}
            <button
              onClick={() => setLeftCollapsed(true)}
              className="absolute -right-3 top-1/2 z-10 h-6 w-6 rounded-full border border-border bg-white shadow-sm flex items-center justify-center hover:bg-surface-2 transition-colors"
              title="Collapse folders"
            >
              <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </aside>
        )}

        {/* Middle Panel - File List (Expands when panels collapse) */}
        <section className={`${leftCollapsed ? 'col-span-9' : 'col-span-6'} flex min-h-0 flex-col border-r border-border`}>
          <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-3 text-[12.5px]">
            <nav className="flex items-center gap-1 text-muted-foreground">
              <Folder className="h-3.5 w-3.5" />
              <span>Matters</span>
              <ChevronRight className="h-3 w-3" />
              <span>CS-2041</span>
              <ChevronRight className="h-3 w-3" />
              <span className="font-medium text-foreground">02 Discovery</span>
            </nav>
            <span className="ml-auto text-muted-foreground">{documents.filter(doc =>
              doc.caseId === "CS-2041" &&
              (doc.type === "Filed" || doc.type === "Received")
            ).length} items</span>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full text-[13px]">
              <thead className="sticky top-0 bg-background text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                <tr>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold w-8">
                    <input type="checkbox" className="accent-primary" />
                  </th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Name</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Type</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Modified</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Owner</th>
                  <th className="border-b border-border px-3 py-2 text-right font-semibold">Size</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Access</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc, i) => (
                  <tr key={doc.id} className={`hover:bg-surface transition-colors ${i === 0 ? "bg-primary/5" : ""}`}>
                    <td className="border-b border-border/60 px-3 py-2">
                      <input type="checkbox" className="accent-primary" />
                    </td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <span className="font-medium">{doc.name}</span>
                          <span className="rounded bg-surface-2 px-1 font-mono text-[10px] text-muted-foreground">v{doc.v}</span>
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{doc.type}</td>
                    <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{doc.modified}</td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <div className="flex items-center gap-1.5"><Avatar name={doc.owner} size={18} /><span>{doc.owner}</span></div>
                    </td>
                    <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">{doc.size}</td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <Badge tone={doc.perm === "Restricted" ? "warning" : "muted"}>
                        {doc.perm === "Restricted" ? <Lock className="h-2.5 w-2.5" /> : <Users className="h-2.5 w-2.5" />}
                        {doc.perm}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Panel - Preview (Collapsible) */}
        {!rightCollapsed && (
          <aside className="col-span-3 flex min-h-0 flex-col bg-surface-2/40 relative">
            <button
              onClick={() => setRightCollapsed(true)}
              className="absolute -left-3 top-1/2 z-10 h-6 w-6 rounded-full border border-border bg-white shadow-sm flex items-center justify-center hover:bg-surface-2 transition-colors"
              title="Collapse preview"
            >
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </button>

            <div className="border-b border-border p-4">
              <div className="mb-2 flex h-32 items-center justify-center rounded-md border border-dashed border-border bg-background text-muted-foreground">
                {documents.length > 0 ? (
                  <FileText className="h-10 w-10 opacity-50" />
                ) : (
                  <div className="text-[10px]">No document selected</div>
                )}
              </div>
              {documents.length > 0 && (
                <div>
                  <div className="text-[13px] font-semibold">{documents[0].name}</div>
                  <div className="text-[11.5px] text-muted-foreground">{documents[0].type} · {documents[0].size} · v{documents[0].v}</div>
                  <div className="mt-3 flex gap-1.5">
                    <Btn variant="default" size="sm">Preview</Btn>
                    <Btn variant="default" size="sm"><Share2 className="h-3 w-3" />Share</Btn>
                    <Btn variant="ghost" size="sm"><History className="h-3 w-3" /></Btn>
                  </div>
                </div>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {documents.length > 0 ? (
                <div>
                  <MetaRow k="Matter" v={`CS-${documents[0].caseId?.substring(3) || "2041"} · ${documents[0].caseId === "CS-2041" ? "Kaur v. Meridian" : documents[0].caseId === "CS-2118" ? "Aeon Labs" : documents[0].caseId === "CS-2087" ? "Northwind" : "State v. Ramanathan"}`} />
                  <MetaRow k="Practice area" v="Litigation" />
                  <MetaRow k="Uploaded" v={documents[0].uploadedAt ? new Date(documents[0].uploadedAt).toLocaleDateString('en-GB', { year: 'numeric', month: '2-digit', day: '2-digit' }) + ', ' + new Date(documents[0].uploadedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : "Unknown"} />
                  <MetaRow k="Owner" v={documents[0].owner} />
                  <MetaRow k="Access" v="Case team (5)" />
                  <MetaRow k="Retention" v="7 years post-close" />

                  <div className="mt-4 mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Version history</div>
                  <ul className="space-y-1.5">
                    {[4, 3, 2, 1].map((v) => (
                      <li key={v} className="flex items-center gap-2 rounded-md border border-border bg-background p-2 text-[12px] hover:bg-surface transition-colors">
                        <span className="font-mono text-muted-foreground">v{v}</span>
                        <span className="text-muted-foreground">{documents[0].owner}</span>
                        <span className="ml-auto text-muted-foreground">{v === documents[0].v ? "Today" : `${documents[0].v - v}d ago`}</span>
                        <Btn variant="ghost" size="sm" className="opacity-0 hover:opacity-100 transition-opacity">
                          <Download className="h-3 w-3" />
                        </Btn>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="text-center text-muted-foreground text-[12px] py-8">
                  Select a document to see details
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function MetaRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="mb-2 flex items-start justify-between gap-3 text-[12.5px]">
      <span className="text-muted-foreground">{k}</span>
      <span className="text-right font-medium">{v}</span>
    </div>
  );
}

function TreeNode({ nodes, depth }: { nodes: any[]; depth: number }) {
  return (
    <ul>
      {nodes.map((n, i) => (
        <li key={i}>
          <div
            className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 ${n.active ? "bg-primary/15 text-foreground" : "hover:bg-surface"}`}
            style={{ paddingLeft: 6 + depth * 12 }}
          >
            {n.children ? (
              n.open ? <FolderOpen className="h-3.5 w-3.5 text-primary" /> : <Folder className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <File className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="truncate">{n.label}</span>
            <span className="ml-auto font-mono text-[10.5px] text-muted-foreground">{n.count}</span>
          </div>
          {n.open && n.children && <TreeNode nodes={n.children} depth={depth + 1} />}
        </li>
      ))}
    </ul>
  );
}
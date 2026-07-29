import { Link } from "react-router-dom";
import {
  ChevronRight,
  Download,
  Filter,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Columns3,
  Briefcase,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Avatar, AvatarStack, Badge, Btn, PageHeader, Tabs } from "@/components/page";
import { BottomSheet } from "@/components/mobile-nav";
import { useDB } from "@/lib/db";
import { Case } from "@/lib/db/types";

// Helper function to convert a DB case record to a UI case object
function mapDbCaseToUi(dbCase: Case) {
  return {
    ...dbCase,
    // All fields are already in the correct format from the database
    // The team field is already parsed as an array by findAllCases
  };
}

// FilterChip component - defined inline
function FilterChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[12.5px] text-muted-foreground">
      <span className="font-medium">{label}:</span>
      <span>{value}</span>
    </div>
  );
}

export default function Cases() {
  const { sqlite } = useDB();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  // Load cases from database on initial render
  useEffect(() => {
    loadCases();
  }, [sqlite]);

  const loadCases = useCallback(async () => {
    if (!sqlite) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Try to get cases from SQLite database
      const dbCases = sqlite.findAllCases();

      if (dbCases.length > 0) {
        // Map DB cases to UI cases
        const uiCases = dbCases.map(mapDbCaseToUi);
        setCases(uiCases);
      } else {
        // Database is empty, seed with initial data
        const initialCases: any[] = [
          {
            id: "CS-2041",
            title: "Kaur v. Meridian Holdings",
            client: "Ravinder Kaur",
            practice: "Litigation",
            stage: "Discovery",
            priority: "High",
            team: ["Priya Sharma", "Rohan Mehta", "Anika Rao"],
            next: "22 Jul · Hearing",
            value: "₹42.0L",
            status: "Active",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-2118",
            title: "Aeon Labs — IP Portfolio",
            client: "Aeon Labs Pvt Ltd",
            practice: "IP",
            stage: "Filing",
            priority: "High",
            team: ["Rohan Mehta", "Vikram Iyer"],
            next: "24 Jul · IPAB",
            value: "₹28.5L",
            status: "Active",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-2087",
            title: "Northwind — Series B advisory",
            client: "Northwind Trading Co.",
            practice: "Corporate",
            stage: "Diligence",
            priority: "Med",
            team: ["Priya Sharma", "Vikram Iyer"],
            next: "26 Jul · Review",
            value: "₹85.0L",
            status: "Active",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-1998",
            title: "State v. Ramanathan",
            client: "K. Ramanathan",
            practice: "Criminal",
            stage: "Trial",
            priority: "High",
            team: ["Priya Sharma"],
            next: "23 Jul · Hearing",
            value: "—",
            status: "Active",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-2064",
            title: "Halcyon Estates lease dispute",
            client: "Halcyon Estates",
            practice: "Real Estate",
            stage: "Mediation",
            priority: "Med",
            team: ["Anika Rao", "Vikram Iyer"],
            next: "28 Jul · Session",
            value: "₹14.2L",
            status: "On hold",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-2003",
            title: "Zenith Motors — MSA review",
            client: "Zenith Motors",
            practice: "Corporate",
            stage: "Drafting",
            priority: "Low",
            team: ["Rohan Mehta"],
            next: "05 Aug · Draft due",
            value: "₹6.8L",
            status: "Active",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: "CS-1876",
            title: "Verma family estate settlement",
            client: "Verma Family Trust",
            practice: "Wills & Trusts",
            stage: "Closed",
            priority: "Low",
            team: ["Priya Sharma"],
            next: "—",
            value: "₹52.0L",
            status: "Closed",
            description: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];

        setCases(initialCases.map(mapDbCaseToUi));

        // Save to database for future use
        initialCases.forEach((caseData) => {
          sqlite.createCase(caseData);
        });
      }
    } catch (err) {
      setError("Failed to load cases");
      console.error("Error loading cases:", err);

      // Fallback to hardcoded data for demonstration
      const fallbackCases: any[] = [
        {
          id: "CS-2041",
          title: "Kaur v. Meridian Holdings",
          client: "Ravinder Kaur",
          practice: "Litigation",
          stage: "Discovery",
          priority: "High",
          team: ["Priya Sharma", "Rohan Mehta", "Anika Rao"],
          next: "22 Jul · Hearing",
          value: "₹42.0L",
          status: "Active",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-2118",
          title: "Aeon Labs — IP Portfolio",
          client: "Aeon Labs Pvt Ltd",
          practice: "IP",
          stage: "Filing",
          priority: "High",
          team: ["Rohan Mehta", "Vikram Iyer"],
          next: "24 Jul · IPAB",
          value: "₹28.5L",
          status: "Active",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-2087",
          title: "Northwind — Series B advisory",
          client: "Northwind Trading Co.",
          practice: "Corporate",
          stage: "Diligence",
          priority: "Med",
          team: ["Priya Sharma", "Vikram Iyer"],
          next: "26 Jul · Review",
          value: "₹85.0L",
          status: "Active",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-1998",
          title: "State v. Ramanathan",
          client: "K. Ramanathan",
          practice: "Criminal",
          stage: "Trial",
          priority: "High",
          team: ["Priya Sharma"],
          next: "23 Jul · Hearing",
          value: "—",
          status: "Active",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-2064",
          title: "Halcyon Estates lease dispute",
          client: "Halcyon Estates",
          practice: "Real Estate",
          stage: "Mediation",
          priority: "Med",
          team: ["Anika Rao", "Vikram Iyer"],
          next: "28 Jul · Session",
          value: "₹14.2L",
          status: "On hold",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-2003",
          title: "Zenith Motors — MSA review",
          client: "Zenith Motors",
          practice: "Corporate",
          stage: "Drafting",
          priority: "Low",
          team: ["Rohan Mehta"],
          next: "05 Aug · Draft due",
          value: "₹6.8L",
          status: "Active",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: "CS-1876",
          title: "Verma family estate settlement",
          client: "Verma Family Trust",
          practice: "Wills & Trusts",
          stage: "Closed",
          priority: "Low",
          team: ["Priya Sharma"],
          next: "—",
          value: "₹52.0L",
          status: "Closed",
          description: "",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      setCases(fallbackCases.map(mapDbCaseToUi));
    } finally {
      setLoading(false);
    }
  }, [sqlite]);

  // Persist changes to database
  useEffect(() => {
    if (!loading && cases.length > 0) {
      try {
        // We don't have any UI to modify cases, so this effect is not strictly needed.
        // But we'll keep it for completeness.
        // In a real app, we would compare the previous state and only update changed records.
        // For now, we'll just do nothing.
      } catch (err) {
        console.warn("Failed to persist cases:", err);
      }
    }
  }, [cases, loading, sqlite]);

  // Since we don't have UI to add/update/delete cases, we don't need to implement those callbacks.
  // If we were to add them, they would be similar to the other routes.

  return (
    <div className="h-full">
      <div className="h-full md:hidden">
        <MobileCases cases={cases} />
      </div>

      <div className="hidden h-full md:flex md:flex-col">
        <PageHeader
          breadcrumbs={[{ label: "Practice" }, { label: "Cases" }]}
          title="Cases"
          description={`${cases.length} active • ${cases.filter(c => c.status === "On hold").length} on hold • ${cases.filter(c => c.status === "Closed").length} closed year-to-date`}
          actions={
            <div className="flex items-center gap-2">
              <Btn variant="default"><Download className="h-3.5 w-3.5" /> Export</Btn>
              <Btn variant="primary"><Plus className="h-3.5 w-3.5" /> New case</Btn>
            </div>
          }
          tabs={
            <Tabs
              active="all"
              items={[
                { key: "all", label: "All", count: cases.length },
                { key: "mine", label: "Assigned to me", count: 14 }, // Placeholder - would need current user filter
                { key: "watch", label: "Watching", count: 6 }, // Placeholder
                { key: "closed", label: "Closed", count: cases.filter(c => c.status === "Closed").length },
              ]}
            />
          }
        />
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
          <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[12.5px] text-muted-foreground focus-within:border-primary">
            <Search className="h-3.5 w-3.5" />
            <input
              placeholder="Search 257 cases…"
              className="w-64 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <FilterChip label="Practice" value="All" />
          <FilterChip label="Stage" value="Any" />
          <FilterChip label="Owner" value="Anyone" />
          <FilterChip label="Priority" value="Any" />
          <Btn variant="ghost" size="sm"><Filter className="h-3.5 w-3.5" />Add filter</Btn>
          <div className="ml-auto flex items-center gap-1">
            <Btn variant="ghost" size="sm"><SlidersHorizontal className="h-3.5 w-3.5" />Group</Btn>
            <Btn variant="ghost" size="sm"><Columns3 className="h-3.5 w-3.5" />Columns</Btn>
            <Btn variant="ghost" size="sm">Save view</Btn>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto">
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <Th className="w-8"><input type="checkbox" className="accent-primary" /></Th>
                <Th className="w-6" />
                <Th>Case</Th>
                <Th>Client</Th>
                <Th>Practice</Th>
                <Th>Stage</Th>
                <Th>Priority</Th>
                <Th>Team</Th>
                <Th>Next action</Th>
                <Th className="text-right">Value</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="group hover:bg-surface">
                  <Td><input type="checkbox" className="accent-primary" /></Td>
                  <Td>
                    <Star className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-warning" />
                  </Td>
                  <Td>
                    <div className="flex flex-col">
                      <span className="font-medium">{c.title}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">{c.id}</span>
                    </div>
                  </Td>
                  <Td>{c.client}</Td>
                  <Td>{c.practice}</Td>
                  <Td>{c.stage}</Td>
                  <Td>
                    <span className="px-2 py-0.5 rounded text-xs font-medium">
                      {c.priority === "High" ? (
                        <span className="bg-red-100 text-red-800">High</span>
                      ) : c.priority === "Medium" ? (
                        <span className="bg-yellow-100 text-yellow-800">Medium</span>
                      ) : (
                        <span className="bg-green-100 text-green-800">Low</span>
                      )}
                    </span>
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {c.team.map((member, index) => (
                        <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">{member}</span>
                      ))}
                    </div>
                  </Td>
                  <Td>{c.next}</Td>
                  <Td className="text-right">{c.value}</Td>
                  <Td>
                    <Badge
                      tone={
                        c.status === "Active"
                          ? "success"
                          : c.status === "On hold"
                            ? "warning"
                            : c.status === "Closed"
                              ? "secondary"
                              : "default"
                      }
                    >
                      {c.status}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {false && (
          <BottomSheet title="Filter cases" onClose={() => setFilterOpen(false)}>
            <div className="space-y-4 p-4">
              {[
                { label: "Practice", values: ["Litigation", "IP", "Corporate", "Criminal", "Real Estate"] },
                { label: "Stage", values: ["Discovery", "Filing", "Diligence", "Trial", "Mediation", "Drafting", "Closed"] },
                { label: "Priority", values: ["High", "Med", "Low"] },
              ].map((g) => (
                <div key={g.label}>
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                    {g.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.values.map((v) => (
                      <button
                        key={v}
                        className="rounded-full border border-border bg-surface px-3 py-1.5 text-[12px] font-medium active:bg-accent"
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-2">
                <button className="h-11 flex-1 rounded-lg border border-border bg-surface text-[13px] font-semibold">
                  Reset
                </button>
                <button
                  onClick={() => setFilterOpen(false)}
                  className="h-11 flex-1 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground"
                >
                  Apply
                </button>
              </div>
            </div>
          </BottomSheet>
        )}
      </div>
    </div>
  );
}

function MobileCases({ cases }: { cases: Case[] }) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-background px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Cases</h2>
            <p className="text-sm text-muted-foreground">{cases.length} matters in view</p>
          </div>
          <Btn variant="primary" size="sm">
            <Plus className="h-3.5 w-3.5" />
            New
          </Btn>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-3">
          {cases.map((item) => (
            <div key={item.id} className="rounded-lg border border-border bg-background p-3 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium">{item.title}</div>
                  <div className="text-sm text-muted-foreground">{item.client}</div>
                </div>
                <Badge tone={item.status === "Closed" ? "muted" : item.status === "On hold" ? "warning" : "success"}>
                  {item.status}
                </Badge>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span>{item.practice}</span>
                <span>•</span>
                <span>{item.stage}</span>
                <span>•</span>
                <span>{item.next}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper components (these would normally be imported from components)
function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-6 py-4">{children}</td>;
}

function Button({ variant, size, children }: { variant: string; size: string; children: React.ReactNode }) {
  return (
    <button className={`px-4 py-2 rounded ${variant === "primary" ? "bg-primary text-primary-foreground" : variant === "destructive" ? "bg-destructive text-destructive-foreground" : "bg-white text-gray-700 border border-gray-300"} ${size === "sd" ? "text-sm" : size === "xs" ? "text-xs" : "text-base"}`}>
      {children}
    </button>
  );
}

function Span({ children, ...props }: { children: React.ReactNode } & React.ComponentPropsWithoutRef<"span">) {
  return <span {...props}>{children}</span>;
}
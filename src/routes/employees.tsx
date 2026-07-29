import { Link } from "react-router-dom";
import { Filter, Plus, Search } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Avatar, Badge, Btn, PageHeader, Tabs } from "@/components/page";
import { useDB } from "@/lib/db";
import { Employee } from "@/lib/db/types";

// Helper function to convert a DB employee record to a UI employee object
function mapDbEmployeeToUi(dbEmployee: Employee) {
  // Convert numeric booleans back to boolean
  const leave = typeof dbEmployee.leave === "number" ? !!dbEmployee.leave : dbEmployee.leave;

  return {
    ...dbEmployee,
    leave,
  };
}

export default function EmployeesList() {
  const { sqlite } = useDB();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load employees from database on initial render
  useEffect(() => {
    loadEmployees();
  }, [sqlite]);

  const loadEmployees = useCallback(async () => {
    if (!sqlite) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Try to get employees from SQLite database
      const dbEmployees = sqlite.findAllEmployees();

      if (dbEmployees.length > 0) {
        // Map DB employees to UI employees
        const uiEmployees = dbEmployees.map(mapDbEmployeeToUi);
        setEmployees(uiEmployees);
      } else {
        // Database is empty, seed with initial data
        const initialEmployees: any[] = [
          { id: "E-014", name: "Priya Sharma", role: "Senior Lawyer", dept: "Litigation", mgr: "Arvind Menon", cases: 12, tasks: 34, load: 85, status: "Online", leave: false },
          { id: "E-017", name: "Rohan Mehta", role: "Lawyer", dept: "Litigation", mgr: "Priya Sharma", cases: 9, tasks: 22, load: 95, status: "Online", leave: false },
          { id: "E-023", name: "Anika Rao", role: "Junior Lawyer", dept: "IP", mgr: "Priya Sharma", cases: 6, tasks: 18, load: 105, status: "In hearing", leave: false },
          { id: "E-031", name: "Vikram Iyer", role: "Legal Associate", dept: "Corporate", mgr: "Priya Sharma", cases: 4, tasks: 11, load: 55, status: "Away", leave: false },
          { id: "E-034", name: "Meera Nair", role: "Documentation Executive", dept: "Operations", mgr: "Sunita B.", cases: 0, tasks: 27, load: 77, status: "Online", leave: false },
          { id: "E-041", name: "Farah Sheikh", role: "Receptionist", dept: "Front office", mgr: "Sunita B.", cases: 0, tasks: 8, load: 60, status: "Online", leave: false },
          { id: "E-045", name: "Suresh Iyengar", role: "Accountant", dept: "Finance", mgr: "Arvind Menon", cases: 0, tasks: 14, load: 70, status: "Offline", leave: false },
          { id: "E-002", name: "Arvind Menon", role: "Super Admin", dept: "Executive", mgr: "—", cases: 3, tasks: 5, load: 30, status: "Online", leave: false },
          { id: "E-050", name: "Devika Bhat", role: "Office Staff", dept: "Operations", mgr: "Sunita B.", cases: 0, tasks: 0, load: 0, status: "Invited", leave: false },
          { id: "E-029", name: "Nikhil Sharma", role: "Lawyer", dept: "Litigation", mgr: "Priya Sharma", cases: 7, tasks: 19, load: 82, status: "Offline", leave: true },
        ];

        setEmployees(initialEmployees.map(mapDbEmployeeToUi));

        // Save to database for future use
        initialEmployees.forEach((employee) => {
          sqlite.createEmployee(employee);
        });
      }
    } catch (err) {
      setError("Failed to load employees");
      console.error("Error loading employees:", err);

      // Fallback to hardcoded data for demonstration
      const fallbackEmployees: any[] = [
        { id: "E-014", name: "Priya Sharma", role: "Senior Lawyer", dept: "Litigation", mgr: "Arvind Menon", cases: 12, tasks: 34, load: 85, status: "Online", leave: false },
        { id: "E-017", name: "Rohan Mehta", role: "Lawyer", dept: "Litigation", mgr: "Priya Sharma", cases: 9, tasks: 22, load: 95, status: "Online", leave: false },
        { id: "E-023", name: "Anika Rao", role: "Junior Lawyer", dept: "IP", mgr: "Priya Sharma", cases: 6, tasks: 18, load: 105, status: "In hearing", leave: false },
        { id: "E-031", name: "Vikram Iyer", role: "Legal Associate", dept: "Corporate", mgr: "Priya Sharma", cases: 4, tasks: 11, load: 55, status: "Away", leave: false },
        { id: "E-034", name: "Meera Nair", role: "Documentation Executive", dept: "Operations", mgr: "Sunita B.", cases: 0, tasks: 27, load: 77, status: "Online", leave: false },
        { id: "E-041", name: "Farah Sheikh", role: "Receptionist", dept: "Front office", mgr: "Sunita B.", cases: 0, tasks: 8, load: 60, status: "Online", leave: false },
        { id: "E-045", name: "Suresh Iyengar", role: "Accountant", dept: "Finance", mgr: "Arvind Menon", cases: 0, tasks: 14, load: 70, status: "Offline", leave: false },
        { id: "E-002", name: "Arvind Menon", role: "Super Admin", dept: "Executive", mgr: "—", cases: 3, tasks: 5, load: 30, status: "Online", leave: false },
        { id: "E-050", name: "Devika Bhat", role: "Office Staff", dept: "Operations", mgr: "Sunita B.", cases: 0, tasks: 0, load: 0, status: "Invited", leave: false },
        { id: "E-029", name: "Nikhil Sharma", role: "Lawyer", dept: "Litigation", mgr: "Priya Sharma", cases: 7, tasks: 19, load: 82, status: "Offline", leave: true },
      ];

      setEmployees(fallbackEmployees.map(mapDbEmployeeToUi));
    } finally {
      setLoading(false);
    }
  }, [sqlite]);

  // Persist changes to database
  useEffect(() => {
    if (!loading && employees.length > 0) {
      try {
        // In a real app, we would compare previous state and only update changed employees
        // For now, we'll just do nothing on update since we don't have edit UI
      } catch (err) {
        console.warn("Failed to persist employees:", err);
      }
    }
  }, [employees, loading, sqlite]);

  // Since we don't have UI to add/update/delete employees, we don't need to implement those callbacks.
  // If we were to add them, they would be similar to the other routes.

  // Helper function to determine badge tone based on load percentage
  function loadTone(l: number) {
    if (l >= 100) return "bg-destructive";
    if (l >= 85) return "bg-warning";
    return "bg-primary";
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Employees" }]}
        title="Employees"
        description={`${employees.length} total · ${employees.filter(e => e.status === "Online" && !e.leave).length} active · ${employees.filter(e => e.leave === true).length} on leave · ${employees.filter(e => e.status === "Invited").length} invited`}
        actions={
          <>
            <Btn variant="default"><Filter className="h-3.5 w-3.5" />Filters</Btn>
            <Btn variant="primary"><Plus className="h-3.5 w-3.5" />Invite person</Btn>
          </>
        }
        tabs={
          <Tabs
            active="all"
            items={[
              { key: "all", label: "All", count: employees.length },
              { key: "lawyers", label: "Lawyers", count: employees.filter(e => e.role.includes("Lawyer") || e.role.includes("Attorney")).length },
              { key: "ops", label: "Operations", count: employees.filter(e => e.dept === "Operations" || e.dept === "Front office").length },
              { key: "finance", label: "Finance", count: employees.filter(e => e.dept === "Finance").length },
              { key: "leave", label: "On leave", count: employees.filter(e => e.leave === true).length },
              { key: "invited", label: "Invited", count: employees.filter(e => e.status === "Invited").length },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input placeholder="Search name, role, department…" className="w-72 bg-transparent text-[12.5px] focus:outline-none" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[13px]">
          <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Person</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Role</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Department</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Reports to</th>
              <th className="border-b border-border px-3 py-2 text-right font-semibold">Cases</th>
              <th className="border-b border-border px-3 py-2 text-right font-semibold">Tasks</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Workload</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="hover:bg-surface">
                <td className="border-b border-border/60 px-3 py-2">
                  <Link to={`/employees/${e.id}`} className="flex items-center gap-2">
                    <Avatar name={e.name} size={24} />
                    <div className="leading-tight">
                      <div className="font-medium">{e.name}</div>
                      <div className="font-mono text-[10.5px] text-muted-foreground">{e.id}</div>
                    </div>
                  </Link>
                </td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{e.role}</td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{e.dept}</td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{e.mgr}</td>
                <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{e.cases}</td>
                <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{e.tasks}</td>
                <td className="border-b border-border/60 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2">
                      <div className={`h-full ${loadTone(e.load)}`} style={{ width: `${Math.min(100, e.load)}%` }} />
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">{e.load}%</span>
                  </div>
                </td>
                <td className="border-b border-border/60 px-3 py-2">
                  {e.leave ? (
                    <Badge tone="warning">On leave</Badge>
                  ) : (
                    <Badge tone={e.status === "Online" ? "success" : e.status === "In hearing" ? "info" : e.status === "Invited" ? "warning" : "neutral"}>{e.status}</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
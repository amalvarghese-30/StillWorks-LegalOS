// src/lib/clients.ts
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useAuth } from "./auth";

export type Client = {
    id: string;
    name: string;
    type: "individual" | "corporate" | "government" | "trust" | "society" | "builder" | "developer";
    status: "active" | "inactive" | "prospect" | "former" | "blocked" | "archived";
    industry?: string;
    matters: number;
    wip: string;
    relSince: string;
    owner: string;
    risk: "Low" | "Med" | "High";
    contacts: Contact[];
    address: Address;
    taxInfo: TaxInfo;
    notes?: string;
    createdAt: string;
    updatedAt: string;
    tags?: string[];
};

export type Contact = {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    isPrimary: boolean;
    isBilling: boolean;
    isLegal: boolean;
};

export type Address = {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    country: string;
    pinCode: string;
    type: "registered" | "billing" | "shipping" | "other";
};

export type TaxInfo = {
    pan?: string;
    gst?: string;
    cin?: string;
    tan?: string;
    incorporationDate?: string;
};

export type ConflictCheckResult = {
    clientId: string;
    clientName: string;
    reason: string;
    severity: "warning" | "critical" | "info";
};

type ClientsContextValue = {
    clients: Client[];
    loading: boolean;
    error: string | null;
    search: string;
    setSearch: (s: string) => void;
    filters: {
        type?: Client["type"];
        status?: Client["status"];
        owner?: string;
        risk?: Client["risk"];
    };
    setFilters: (f: Partial<ClientsContextValue["filters"]>) => void;
    createClient: (data: Omit<Client, "id" | "createdAt" | "updatedAt" | "matters" | "wip">) => Promise<Client>;
    updateClient: (id: string, data: Partial<Client>) => Promise<Client>;
    archiveClient: (id: string) => Promise<void>;
    restoreClient: (id: string) => Promise<void>;
    getClient: (id: string) => Client | undefined;
    conflictCheck: (name: string, email?: string, phone?: string) => Promise<ConflictCheckResult[]>;
    deleteClient: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
};

const ClientsContext = createContext<ClientsContextValue | null>(null);

const STORAGE_KEY = "sw.clients";

export function ClientsProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [filters, setFiltersState] = useState<ClientsContextValue["filters"]>({});

    const loadClients = useCallback(async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // In production: const response = await fetch("/api/clients");
            // const data = await response.json();

            // For now, generate mock data
            const mockClients = generateMockClients();
            setClients(mockClients);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load clients");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadClients();
    }, [loadClients]);

    const setFilters = useCallback((f: Partial<ClientsContextValue["filters"]>) => {
        setFiltersState((prev) => ({ ...prev, ...f }));
    }, []);

    const getFilteredClients = useCallback(() => {
        let result = clients;

        // Apply search
        if (search.trim()) {
            const q = search.toLowerCase().trim();
            result = result.filter((c) =>
                c.name.toLowerCase().includes(q) ||
                c.contacts.some((ct) => ct.name.toLowerCase().includes(q) || ct.email.toLowerCase().includes(q)) ||
                c.id.toLowerCase().includes(q)
            );
        }

        // Apply filters
        if (filters.type) {
            result = result.filter((c) => c.type === filters.type);
        }
        if (filters.status) {
            result = result.filter((c) => c.status === filters.status);
        }
        if (filters.owner) {
            result = result.filter((c) => c.owner === filters.owner);
        }
        if (filters.risk) {
            result = result.filter((c) => c.risk === filters.risk);
        }

        return result;
    }, [clients, search, filters]);

    const createClient = useCallback(async (data: Omit<Client, "id" | "createdAt" | "updatedAt" | "matters" | "wip">): Promise<Client> => {
        try {
            // In production: const response = await fetch("/api/clients", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(data),
            // });
            // const newClient = await response.json();

            const newClient: Client = {
                ...data,
                id: `CL-${String(clients.length + 1).padStart(4, "0")}`,
                matters: 0,
                wip: "₹0",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            setClients((prev) => [newClient, ...prev]);
            return newClient;
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to create client");
        }
    }, [clients]);

    const updateClient = useCallback(async (id: string, data: Partial<Client>): Promise<Client> => {
        try {
            // In production: const response = await fetch(`/api/clients/${id}`, {
            //   method: "PUT",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify(data),
            // });
            // const updated = await response.json();

            let updated: Client | undefined;
            setClients((prev) => {
                const index = prev.findIndex((c) => c.id === id);
                if (index === -1) throw new Error("Client not found");
                updated = { ...prev[index], ...data, updatedAt: new Date().toISOString() };
                const next = [...prev];
                next[index] = updated!;
                return next;
            });

            if (!updated) throw new Error("Client not found");
            return updated;
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to update client");
        }
    }, []);

    const archiveClient = useCallback(async (id: string) => {
        try {
            // In production: await fetch(`/api/clients/${id}/archive`, { method: "POST" });
            setClients((prev) =>
                prev.map((c) =>
                    c.id === id ? { ...c, status: "archived" as Client["status"], updatedAt: new Date().toISOString() } : c
                )
            );
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to archive client");
        }
    }, []);

    const restoreClient = useCallback(async (id: string) => {
        try {
            // In production: await fetch(`/api/clients/${id}/restore`, { method: "POST" });
            setClients((prev) =>
                prev.map((c) =>
                    c.id === id ? { ...c, status: "active" as Client["status"], updatedAt: new Date().toISOString() } : c
                )
            );
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to restore client");
        }
    }, []);

    const getClient = useCallback((id: string) => {
        return clients.find((c) => c.id === id);
    }, [clients]);

    const deleteClient = useCallback(async (id: string) => {
        try {
            // In production: await fetch(`/api/clients/${id}`, { method: "DELETE" });
            setClients((prev) => prev.filter((c) => c.id !== id));
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to delete client");
        }
    }, []);

    const conflictCheck = useCallback(async (name: string, email?: string, phone?: string): Promise<ConflictCheckResult[]> => {
        try {
            // In production: const response = await fetch("/api/clients/conflict-check", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify({ name, email, phone }),
            // });
            // return await response.json();

            // Mock conflict check
            const results: ConflictCheckResult[] = [];
            const searchTerms = name.toLowerCase().split(" ");

            clients.forEach((c) => {
                const matches = searchTerms.some((term) => c.name.toLowerCase().includes(term));
                if (matches) {
                    results.push({
                        clientId: c.id,
                        clientName: c.name,
                        reason: "Name similarity detected",
                        severity: "warning",
                    });
                }
                if (email && c.contacts.some((ct) => ct.email.toLowerCase() === email.toLowerCase())) {
                    results.push({
                        clientId: c.id,
                        clientName: c.name,
                        reason: "Same email address exists",
                        severity: "critical",
                    });
                }
                if (phone && c.contacts.some((ct) => ct.phone === phone)) {
                    results.push({
                        clientId: c.id,
                        clientName: c.name,
                        reason: "Same phone number exists",
                        severity: "critical",
                    });
                }
            });

            return results;
        } catch (err) {
            throw new Error(err instanceof Error ? err.message : "Failed to check conflicts");
        }
    }, [clients]);

    const refresh = useCallback(async () => {
        await loadClients();
    }, [loadClients]);

    const filteredClients = getFilteredClients();

    const value = {
        clients: filteredClients,
        loading,
        error,
        search,
        setSearch,
        filters,
        setFilters,
        createClient,
        updateClient,
        archiveClient,
        restoreClient,
        getClient,
        conflictCheck,
        deleteClient,
        refresh,
    };

    return <ClientsContext.Provider value={ value }> { children } </ClientsContext.Provider>;
}

export function useClients() {
    const context = useContext(ClientsContext);
    if (!context) {
        throw new Error("useClients must be used within a ClientsProvider");
    }
    return context;
}

// Mock data generator
function generateMockClients(): Client[] {
    return [
        {
            id: "CL-0087",
            name: "Northwind Trading Co.",
            type: "corporate",
            status: "active",
            industry: "FMCG",
            matters: 6,
            wip: "₹18.2L",
            relSince: "2019",
            owner: "Priya Sharma",
            risk: "Low",
            contacts: [
                {
                    id: "c1",
                    name: "Anjali Menon",
                    role: "Head, Legal",
                    email: "anjali.menon@northwind.co.in",
                    phone: "+91 98200 12345",
                    isPrimary: true,
                    isBilling: false,
                    isLegal: true,
                },
                {
                    id: "c2",
                    name: "Rakesh Rathod",
                    role: "CFO",
                    email: "rakesh.rathod@northwind.co.in",
                    phone: "+91 98200 67890",
                    isPrimary: false,
                    isBilling: true,
                    isLegal: false,
                },
            ],
            address: {
                line1: "4th Floor, Signature Tower",
                line2: "Bandra Kurla Complex",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400051",
                type: "registered",
            },
            taxInfo: {
                pan: "AAACN1234E",
                gst: "27AAACN1234E1Z1",
                cin: "U51100MH2019PLC123456",
            },
            createdAt: "2019-08-15T10:30:00Z",
            updatedAt: "2026-07-21T14:22:00Z",
            tags: ["FMCG", "MNC", "Strategic"],
        },
        {
            id: "CL-0142",
            name: "Meridian Holdings Ltd.",
            type: "corporate",
            status: "active",
            industry: "Investments",
            matters: 3,
            wip: "₹9.4L",
            relSince: "2022",
            owner: "Rohan Mehta",
            risk: "Med",
            contacts: [
                {
                    id: "c3",
                    name: "Vikram Singh",
                    role: "General Counsel",
                    email: "vikram.singh@meridian.in",
                    phone: "+91 98200 11111",
                    isPrimary: true,
                    isBilling: false,
                    isLegal: true,
                },
            ],
            address: {
                line1: "Level 22, One BKC",
                line2: "Bandra Kurla Complex",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400051",
                type: "registered",
            },
            taxInfo: {
                pan: "AABCM1234F",
                gst: "27AABCM1234F1Z1",
            },
            createdAt: "2022-03-10T09:15:00Z",
            updatedAt: "2026-07-20T16:45:00Z",
        },
        {
            id: "CL-0201",
            name: "Aeon Labs Pvt Ltd",
            type: "corporate",
            status: "active",
            industry: "Biotech",
            matters: 4,
            wip: "₹22.0L",
            relSince: "2023",
            owner: "Rohan Mehta",
            risk: "Low",
            contacts: [
                {
                    id: "c4",
                    name: "Dr. Meera Krishnan",
                    role: "CEO",
                    email: "meera.krishnan@aeonlabs.com",
                    phone: "+91 98200 22222",
                    isPrimary: true,
                    isBilling: false,
                    isLegal: false,
                },
                {
                    id: "c5",
                    name: "Dr. Rajesh Gupta",
                    role: "IP Counsel",
                    email: "rajesh.gupta@aeonlabs.com",
                    phone: "+91 98200 33333",
                    isPrimary: false,
                    isBilling: false,
                    isLegal: true,
                },
            ],
            address: {
                line1: "5th Floor, Biotech Park",
                line2: "Electronic City",
                city: "Bengaluru",
                state: "Karnataka",
                country: "India",
                pinCode: "560100",
                type: "registered",
            },
            taxInfo: {
                pan: "AABCL1234G",
                gst: "29AABCL1234G1Z1",
                cin: "U73100KA2023PTC123456",
            },
            createdAt: "2023-07-01T11:00:00Z",
            updatedAt: "2026-07-19T10:30:00Z",
            tags: ["Biotech", "IP Heavy"],
        },
        {
            id: "CL-0311",
            name: "Ravinder Kaur",
            type: "individual",
            status: "active",
            industry: "—",
            matters: 2,
            wip: "₹4.1L",
            relSince: "2021",
            owner: "Priya Sharma",
            risk: "Med",
            contacts: [
                {
                    id: "c6",
                    name: "Ravinder Kaur",
                    role: "Director",
                    email: "ravinder.kaur@email.com",
                    phone: "+91 98200 44444",
                    isPrimary: true,
                    isBilling: true,
                    isLegal: false,
                },
            ],
            address: {
                line1: "12, Green Valley Apartments",
                line2: "Andheri East",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400093",
                type: "registered",
            },
            taxInfo: {
                pan: "ABCPK1234H",
            },
            createdAt: "2021-11-20T14:30:00Z",
            updatedAt: "2026-07-18T09:15:00Z",
        },
        {
            id: "CL-0388",
            name: "Halcyon Estates",
            type: "corporate",
            status: "active",
            industry: "Real Estate",
            matters: 5,
            wip: "₹6.8L",
            relSince: "2018",
            owner: "Anika Rao",
            risk: "Low",
            contacts: [
                {
                    id: "c7",
                    name: "Sneha Kapoor",
                    role: "Managing Director",
                    email: "sneha.kapoor@halcyon.in",
                    phone: "+91 98200 55555",
                    isPrimary: true,
                    isBilling: true,
                    isLegal: false,
                },
            ],
            address: {
                line1: "8th Floor, Crystal Tower",
                line2: "Worli",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400018",
                type: "registered",
            },
            taxInfo: {
                pan: "AABCH1234I",
                gst: "27AABCH1234I1Z1",
                cin: "U45200MH2018PLC123456",
            },
            createdAt: "2018-05-05T08:45:00Z",
            updatedAt: "2026-07-17T13:20:00Z",
            tags: ["Real Estate", "Developer"],
        },
        {
            id: "CL-0421",
            name: "Zenith Motors",
            type: "corporate",
            status: "active",
            industry: "Automotive",
            matters: 2,
            wip: "₹3.0L",
            relSince: "2024",
            owner: "Rohan Mehta",
            risk: "Low",
            contacts: [
                {
                    id: "c8",
                    name: "Arjun Singh",
                    role: "Legal Head",
                    email: "arjun.singh@zenithmotors.in",
                    phone: "+91 98200 66666",
                    isPrimary: true,
                    isBilling: false,
                    isLegal: true,
                },
            ],
            address: {
                line1: "Plot 42, MIDC",
                line2: "Chakan",
                city: "Pune",
                state: "Maharashtra",
                country: "India",
                pinCode: "411014",
                type: "registered",
            },
            taxInfo: {
                pan: "AABCZ1234J",
                gst: "27AABCZ1234J1Z1",
            },
            createdAt: "2024-01-15T10:00:00Z",
            updatedAt: "2026-07-16T11:45:00Z",
            tags: ["Automotive", "Manufacturing"],
        },
        {
            id: "CL-0455",
            name: "K. Ramanathan",
            type: "individual",
            status: "active",
            industry: "—",
            matters: 1,
            wip: "—",
            relSince: "2025",
            owner: "Priya Sharma",
            risk: "High",
            contacts: [
                {
                    id: "c9",
                    name: "K. Ramanathan",
                    role: "Self",
                    email: "k.ramanathan@email.com",
                    phone: "+91 98200 77777",
                    isPrimary: true,
                    isBilling: true,
                    isLegal: false,
                },
            ],
            address: {
                line1: "34, Ocean View",
                line2: "Juhu",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400049",
                type: "registered",
            },
            taxInfo: {
                pan: "ABCPR1234K",
            },
            createdAt: "2025-06-10T13:00:00Z",
            updatedAt: "2026-07-15T15:30:00Z",
        },
        {
            id: "CL-0470",
            name: "Verma Family Trust",
            type: "trust",
            status: "active",
            industry: "—",
            matters: 1,
            wip: "—",
            relSince: "2020",
            owner: "Priya Sharma",
            risk: "Low",
            contacts: [
                {
                    id: "c10",
                    name: "Sanjay Verma",
                    role: "Trustee",
                    email: "sanjay.verma@vermatrust.in",
                    phone: "+91 98200 88888",
                    isPrimary: true,
                    isBilling: true,
                    isLegal: false,
                },
                {
                    id: "c11",
                    name: "Meera Verma",
                    role: "Trustee",
                    email: "meera.verma@vermatrust.in",
                    phone: "+91 98200 99999",
                    isPrimary: false,
                    isBilling: false,
                    isLegal: false,
                },
            ],
            address: {
                line1: "12, Heritage Apartments",
                line2: "Colaba",
                city: "Mumbai",
                state: "Maharashtra",
                country: "India",
                pinCode: "400005",
                type: "registered",
            },
            taxInfo: {
                pan: "AAATV1234L",
                gst: "27AAATV1234L1Z1",
            },
            createdAt: "2020-09-01T09:30:00Z",
            updatedAt: "2026-07-14T12:00:00Z",
            tags: ["Trust", "Estate"],
        },
    ];
}
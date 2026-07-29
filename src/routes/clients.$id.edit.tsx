// src/routes/clients.$id.edit.tsx
import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { PageHeader, Btn, Panel } from "@/components/page";
import { Field, Input, Select, Textarea } from "@/components/wizard";
import { useClients } from "@/lib/clients";
import { pushToast } from "@/components/enterprise";

export default function EditClientPage() {
    const { id } = useParams() as { id: string };
    const navigate = useNavigate();
    const { getClient, updateClient } = useClients();
    const [loading, setLoading] = useState(false);

    const client = getClient(id);

    const [formData, setFormData] = useState(() => {
        if (!client) return null;
        return {
            name: client.name,
            type: client.type,
            industry: client.industry,
            risk: client.risk,
            status: client.status,
            notes: client.notes || "",
            address: client.address.line1,
            city: client.address.city,
            state: client.address.state,
            pinCode: client.address.pinCode,
            pan: client.taxInfo.pan || "",
            gst: client.taxInfo.gst || "",
            cin: client.taxInfo.cin || "",
        };
    });

    if (!client || !formData) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="text-muted-foreground">Client not found</div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await updateClient(id, {
                name: formData.name,
                type: formData.type,
                industry: formData.industry,
                risk: formData.risk as any,
                status: formData.status as any,
                notes: formData.notes,
                address: {
                    ...client.address,
                    line1: formData.address,
                    city: formData.city,
                    state: formData.state,
                    pinCode: formData.pinCode,
                },
                taxInfo: {
                    ...client.taxInfo,
                    pan: formData.pan,
                    gst: formData.gst,
                    cin: formData.cin,
                },
            });

            pushToast({ tone: "success", title: "Client updated" });
            navigate(`/clients/${id}`);
        } catch (err) {
            pushToast({
                tone: "error",
                title: "Failed to update client",
                description: err instanceof Error ? err.message : "Unknown error",
            });
        } finally {
            setLoading(false);
        }
    };

    const setField = (field: string, value: any) => {
        setFormData((prev) => prev ? { ...prev, [field]: value } : null);
    };

    return (
        <div className="flex h-full flex-col">
            <PageHeader
                breadcrumbs={[
                    { label: "Practice" },
                    { label: "Clients", to: "/clients" },
                    { label: client.id, to: `/clients/${id}` },
                    { label: "Edit" },
                ]}
                title={`Edit client: ${client.name}`}
                actions={
                    <>
                        <Btn variant="outline" onClick={() => navigate(`/clients/${id}`)}>Cancel</Btn>
                        <Btn variant="primary" onClick={handleSubmit} disabled={loading}>
                            {loading ? "Saving..." : "Save changes"}
                        </Btn>
                    </>
                }
            />

            <div className="min-h-0 flex-1 overflow-y-auto p-6">
                <div className="mx-auto max-w-3xl space-y-6">
                    <Panel title="Basic information">
                        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 p-4">
                            <div className="col-span-2">
                                <Field label="Legal name" required>
                                    <Input
                                        value={formData.name}
                                        onChange={(e) => setField("name", e.target.value)}
                                        placeholder="Full legal name"
                                    />
                                </Field>
                            </div>

                            <Field label="Entity type">
                                <Select
                                    value={formData.type}
                                    onChange={(e) => setField("type", e.target.value)}
                                >
                                    <option value="individual">Individual</option>
                                    <option value="corporate">Private company</option>
                                    <option value="corporate">Public company</option>
                                    <option value="corporate">LLP</option>
                                    <option value="government">Government</option>
                                    <option value="trust">Trust</option>
                                    <option value="society">Society</option>
                                    <option value="builder">Builder / Developer</option>
                                </Select>
                            </Field>

                            <Field label="Industry">
                                <Input
                                    value={formData.industry || ""}
                                    onChange={(e) => setField("industry", e.target.value)}
                                    placeholder="e.g. FMCG, Technology"
                                />
                            </Field>

                            <Field label="Risk rating">
                                <Select
                                    value={formData.risk}
                                    onChange={(e) => setField("risk", e.target.value)}
                                >
                                    <option value="Low">Low</option>
                                    <option value="Med">Medium</option>
                                    <option value="High">High</option>
                                </Select>
                            </Field>

                            <Field label="Status">
                                <Select
                                    value={formData.status}
                                    onChange={(e) => setField("status", e.target.value)}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                    <option value="prospect">Prospect</option>
                                    <option value="former">Former</option>
                                    <option value="blocked">Blocked</option>
                                </Select>
                            </Field>

                            <div className="col-span-2">
                                <Field label="Notes">
                                    <Textarea
                                        value={formData.notes}
                                        onChange={(e) => setField("notes", e.target.value)}
                                        rows={3}
                                    />
                                </Field>
                            </div>
                        </form>
                    </Panel>

                    <Panel title="Address">
                        <div className="grid grid-cols-2 gap-4 p-4">
                            <div className="col-span-2">
                                <Field label="Address line 1">
                                    <Input
                                        value={formData.address}
                                        onChange={(e) => setField("address", e.target.value)}
                                    />
                                </Field>
                            </div>

                            <Field label="City">
                                <Input
                                    value={formData.city}
                                    onChange={(e) => setField("city", e.target.value)}
                                />
                            </Field>

                            <Field label="State">
                                <Input
                                    value={formData.state}
                                    onChange={(e) => setField("state", e.target.value)}
                                />
                            </Field>

                            <Field label="PIN Code">
                                <Input
                                    value={formData.pinCode}
                                    onChange={(e) => setField("pinCode", e.target.value)}
                                />
                            </Field>
                        </div>
                    </Panel>

                    <Panel title="Tax & compliance">
                        <div className="grid grid-cols-2 gap-4 p-4">
                            <Field label="PAN">
                                <Input
                                    value={formData.pan || ""}
                                    onChange={(e) => setField("pan", e.target.value.toUpperCase())}
                                />
                            </Field>

                            <Field label="GSTIN">
                                <Input
                                    value={formData.gst || ""}
                                    onChange={(e) => setField("gst", e.target.value.toUpperCase())}
                                />
                            </Field>

                            <Field label="CIN / LLPIN">
                                <Input
                                    value={formData.cin || ""}
                                    onChange={(e) => setField("cin", e.target.value.toUpperCase())}
                                />
                            </Field>
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
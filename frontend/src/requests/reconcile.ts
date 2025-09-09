import type {ReconcilePayload} from "@/types";

const baseUrl = "/api";

export async function reconcileFiles(params: {
    file1: File | null;
    file2: File | null;
    signal?: AbortSignal;
}): Promise<ReconcilePayload> {
    const {file1, file2, signal} = params;

    const form = new FormData();
    if (file1) form.append("file1", file1);
    if (file2) form.append("file2", file2);

    const res = await fetch(`${baseUrl}/reconcile`, {
        method: "POST",
        body: form,
        signal,
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Reconcile failed: ${res.status} ${text}`);
    }

    return res.json();
}

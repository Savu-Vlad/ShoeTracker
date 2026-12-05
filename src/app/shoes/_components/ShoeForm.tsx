import {processShoeData} from "@/app/shoes/actions";

// Add-shoe form (used on /shoes/new and in AddShoePanel); rules mirror processShoeData
export default function ShoeForm() {

    return (
        <form action={processShoeData} className="flex flex-col gap-3 max-w-sm">
            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Model</span>
                <input type="text" name="model" placeholder="e.g. Pegasus 41" required
                       className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Brand (optional)</span>
                <input type="text" name="brand" placeholder="e.g. Nike"
                       className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Starting km (optional)</span>
                <input type="number" name="startKm" placeholder="0" min="0" step="any"
                       className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-sm font-medium">Image URL (optional)</span>
                <input type="url" name="imageUrl" placeholder="https://..."
                       className="rounded-lg border border-gray-300 px-3 py-2" />
            </label>

            <button type="submit" className="self-start cursor-pointer rounded-lg bg-[#C2410C] px-4 py-2 font-medium text-white transition hover:bg-[#9A3412] active:scale-95">
                Save shoe
            </button>
        </form>
    );
}

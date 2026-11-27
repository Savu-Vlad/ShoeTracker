import ShoeForm from "@/app/shoes/_components/ShoeForm";

// Full-page version of the add-shoe form (/shoes/new).
// processShoeData also redirects here with ?error=... when the input is invalid.
export default function NewShoePage() {

    return (
        <main className="p-4">
            <h1 className="text-lg font-medium mb-3">Add a shoe</h1>
            <ShoeForm />
        </main>
    );
}

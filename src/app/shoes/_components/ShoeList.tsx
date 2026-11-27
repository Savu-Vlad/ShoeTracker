import {verifySession} from "@/lib/auth/session";
import {getShoes} from "@/lib/shoes/service";
import type {ShoeListItem} from "@/types/shoe";
import ShoeCard from "@/app/shoes/_components/ShoeCard";

// Loads the logged-in user's shoes and shows one ShoeCard per shoe.
// It reads the session cookie (only known at request time), so it must be rendered inside <Suspense>.
export default async function ShoeList() {
    const userId = await verifySession();

    const shoes: ShoeListItem[] = await getShoes(userId);

    // Empty state instead of an empty grid
    if (shoes.length === 0) {
        return <p className="mt-6 text-gray-500">No shoes yet. Add your first one!</p>;
    }

    return (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shoes.map((shoe) => (
                <li key={shoe.id}>
                    <ShoeCard shoe={shoe} />
                </li>
            ))}
        </ul>
    );
}

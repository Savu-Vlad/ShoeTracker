import Image from "next/image";
import type {ShoeListItem} from "@/types/shoe";
import {setDefaultShoeAction} from "@/app/shoes/actions";

export default function ShoeCard({ shoe, isDefault }: {shoe: ShoeListItem; isDefault: boolean}) {

    // Total km = starting km + all runs in this shoe (calculated in getShoes), one decimal, e.g. "126.1"
    const km = (shoe.totalDistanceMeters / 1000).toFixed(1);

    // Image: the shoe's own picture, or a gray placeholder box when there is none.
    // `unoptimized`: the image can come from any website, so the browser loads it directly
    // (Next's image optimizer only allows the hosts listed in next.config.ts).
    // `referrerPolicy="no-referrer"`: the image's website isn't told which page of ours loaded it.
    let image = <div className="h-40 w-full rounded-t-xl bg-gray-100 flex items-center justify-center text-sm text-gray-400">
        No image
    </div>;

    if (shoe.imageUrl !== null) {
        image = <Image
            src={shoe.imageUrl}
            alt={shoe.name}
            width={400}
            height={160}
            unoptimized
            referrerPolicy="no-referrer"
            // object-contain: show the WHOLE image (images have different shapes), scaled to fit the box;
            // the leftover space is filled with the white background instead of cropping the shoe
            className="h-40 w-full rounded-t-xl bg-white object-contain p-2"
        />;
    }


    let defaultSection = <form action={setDefaultShoeAction}>
        <input type="hidden" name="shoeId" value={shoe.id} />
        <button
            type="submit"
            className="cursor-pointer rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 transition hover:bg-gray-100 active:scale-95"
        >
            Set as default
        </button>
    </form>;

    if (isDefault) {
        defaultSection = <span className="inline-block rounded-md bg-[#FC5200] px-2 py-1 text-xs font-medium text-white">
            Default
        </span>;
    }

    // Retired shoes are shown faded
    let cardClassName = "rounded-xl border border-gray-200 shadow-sm";
    if (shoe.isRetired) {
        cardClassName = cardClassName + " opacity-60";
    }

    return (
        <div className={cardClassName}>
            {image}

            <div className="p-3">
                {shoe.brand !== null && <p className="text-xs uppercase text-gray-500">{shoe.brand}</p>}
                <h3 className="font-medium">{shoe.name}</h3>
                <p className="text-sm text-gray-700">{km} km</p>
                {shoe.isRetired && <p className="text-xs text-gray-500">Retired</p>}

                <div className="mt-2">
                    {defaultSection}
                </div>
            </div>
        </div>
    );
}

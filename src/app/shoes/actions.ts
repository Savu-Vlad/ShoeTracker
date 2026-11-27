"use server"


import {redirect} from "next/navigation";
import {createShoe, setDefaultShoe} from "@/lib/shoes/service";
import {verifySession} from "@/lib/auth/session";
import type {NewShoeInput} from "@/types/shoe";

export async function processShoeData(data: FormData) {
    const userId = await verifySession();

    const rawModel = data.get("model");
    const rawBrand = data.get("brand");
    const rawStartKm = data.get("startKm");
    const rawImageUrl = data.get("imageUrl");

    let name: string = "";
    let brand: string | null = null;
    let imageUrl: string | null = null;
    let startingDistanceMeters: number = 0;

    if (typeof rawModel !== "string" || rawModel.trim() === "") {
        redirect("/shoes/new?error=name_required");
    }

    name = rawModel.trim();

    // Brand (optional): empty means null
    if (typeof rawBrand === "string" && rawBrand.trim() !== "") {
        brand = rawBrand.trim();
    }

    // Starting km (optional): empty means 0
    if (typeof rawStartKm === "string" && rawStartKm.trim() !== "") {
        const startKm = Number(rawStartKm);

        // Number("abc") gives NaN ("not a number")
        if (Number.isNaN(startKm) || startKm < 0) {
            redirect("/shoes/new?error=invalid_start_km");
        }

        // The database stores meters
        startingDistanceMeters = startKm * 1000;
    }

    if (typeof rawImageUrl === "string" && rawImageUrl.trim() !== "") {
        const trimmedImageUrl = rawImageUrl.trim();

        if (!trimmedImageUrl.startsWith("http://") && !trimmedImageUrl.startsWith("https://")) {
            redirect("/shoes/new?error=invalid_image_url");
        }

        imageUrl = trimmedImageUrl;
    }

    const newShoe: NewShoeInput = {
        name: name,
        brand: brand,
        imageUrl: imageUrl,
        startingDistanceMeters: startingDistanceMeters,
    };

    await createShoe(userId, newShoe);

    redirect("/dashboard");
}

export async function setDefaultShoeAction(data: FormData) {
    const userId = await verifySession();

    const rawShoeId = data.get("shoeId");

    if (typeof rawShoeId !== "string" || rawShoeId.trim() === "") {
        redirect("/dashboard");
    }

    await setDefaultShoe(userId, rawShoeId.trim());

    redirect("/dashboard");
}

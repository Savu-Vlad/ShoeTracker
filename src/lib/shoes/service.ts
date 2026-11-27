/**
 * Shoe Service
 *
 * Business logic for a user's shoes. Receives already-validated data and the logged-in
 * user's id from the caller (Server Actions, Server Components); never reads forms or cookies itself.
 * Every function takes `userId` so a user can only ever touch their own shoes.
 */

import type {NewShoeInput, ShoeListItem} from "@/types/shoe";
import {prisma} from "@/lib/prisma";
import {getRandomDefaultShoeImage} from "@/lib/shoes/defaultImages";

export async function createShoe(userId: string, data: NewShoeInput) {
    // No picture given: use a random generic shoe picture, chosen once and saved,
    // so the same shoe always shows the same picture
    let imageUrl = data.imageUrl;
    if (imageUrl === null) {
        imageUrl = getRandomDefaultShoeImage();
    }

    return await prisma.shoe.create({
        data: {
            name: data.name,
            brand: data.brand,
            imageUrl: imageUrl,
            startingDistanceMeters: data.startingDistanceMeters,
            // Links the shoe to its owner (the id comes from the session, not from the form)
            userId: userId,
        },
    });
}

export async function getShoes(userId: string): Promise<ShoeListItem[]> {
    const shoes = await prisma.shoe.findMany({
        where: {
            userId: userId,
        },
        select: {
            id: true,
            name: true,
            brand: true,
            imageUrl: true,
            startingDistanceMeters: true,
            isRetired: true,
        },
        orderBy: {
            createdAt: "desc"
        },
    });

    const distancePerShoe = await prisma.activity.groupBy({
        by: ["shoeId"],
        where: {
            userId: userId,
            shoeId: {
                not: null,
            },
        },
        _sum: {
            distanceMeters: true,
        },
    });

    const activityMetersByShoeId = new Map<string, number>();
    for (const group of distancePerShoe) {
        if (group.shoeId !== null && group._sum.distanceMeters !== null) {
            activityMetersByShoeId.set(group.shoeId, group._sum.distanceMeters);
        }
    }

    // Build the list items: each shoe with its total distance
    const shoeListItems: ShoeListItem[] = [];
    for (const shoe of shoes) {
        let activityMeters = 0;
        const summed = activityMetersByShoeId.get(shoe.id);
        if (summed !== undefined) {
            activityMeters = summed;
        }

        shoeListItems.push({
            id: shoe.id,
            name: shoe.name,
            brand: shoe.brand,
            imageUrl: shoe.imageUrl,
            startingDistanceMeters: shoe.startingDistanceMeters,
            totalDistanceMeters: shoe.startingDistanceMeters + activityMeters,
            isRetired: shoe.isRetired,
        });
    }

    return shoeListItems;
}

// Returns the id of the user's default shoe, or null when none is set
export async function getDefaultShoeId(userId: string): Promise<string | null> {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            defaultShoeId: true,
        },
    });

    if (user === null) {
        return null;
    }

    return user.defaultShoeId;
}

export async function setDefaultShoe(userId: string, shoeId: string) {
    const shoe = await prisma.shoe.findFirst({
        where: {
            id: shoeId,
            userId: userId,
        },
        select: {
            id: true,
        },
    });

    if (shoe === null) {
        throw new Error("Shoe not found");
    }

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            defaultShoeId: shoe.id,
        },
    });
}

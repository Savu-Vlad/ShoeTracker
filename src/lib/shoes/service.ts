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

// Returns the user's shoes, newest first, with only the fields the shoe list needs.
// The return type makes TypeScript check that the `select` below matches ShoeListItem.
export async function getShoes(userId: string): Promise<ShoeListItem[]> {
    return await prisma.shoe.findMany({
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
}

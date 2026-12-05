/**
 * Fallback images (public/shoe_models) for shoes without an image URL.
 * Listed explicitly because public/ isn't reliably readable from server code once deployed.
 */

const DEFAULT_SHOE_IMAGES = [
    "/shoe_models/Model1.webp",
    "/shoe_models/Model2.webp",
    "/shoe_models/Model3.webp",
];

// Returns one of the default images, chosen at random
export function getRandomDefaultShoeImage(): string {
    const index = Math.floor(Math.random() * DEFAULT_SHOE_IMAGES.length);
    return DEFAULT_SHOE_IMAGES[index];
}

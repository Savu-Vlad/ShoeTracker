/**
 * Default Shoe Images
 *
 * Generic shoe pictures in public/shoe_models/, used when the user doesn't provide an image URL.
 * Files in public/ are served from the site root, so "public/shoe_models/Model1.webp" is "/shoe_models/Model1.webp".
 *
 * The list is written by hand instead of reading the folder at runtime, because the public/ folder
 * isn't always readable from server code once the app is deployed.
 * When you add a picture: convert it to .webp, put it in public/shoe_models/ and add its path here.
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

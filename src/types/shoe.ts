/**
 * Shoe Types
 */

// The data needed to create a shoe, AFTER the form input has been checked and converted.
// Built by the Server Action (src/app/shoes/actions.ts) and passed to createShoe in lib/shoes/service.ts.
// userId is not in here on purpose: it comes from the session, never from the form.
export interface NewShoeInput {
    name: string;                   // the model name, e.g. "Pegasus 41"
    brand: string | null;           // null when left empty
    imageUrl: string | null;        // null: createShoe picks a random default picture
    startingDistanceMeters: number; // already converted from km to meters
}

// One shoe as shown in the shoe list / ShoeCard.
// Returned by getShoes in lib/shoes/service.ts.
export interface ShoeListItem {
    id: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;        // null shows the placeholder image
    startingDistanceMeters: number; // meters; convert to km only when displaying
    totalDistanceMeters: number;    // starting distance + all activities done in this shoe (calculated, not stored)
    isRetired: boolean;
}

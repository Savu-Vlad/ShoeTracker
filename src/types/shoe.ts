/**
 * Shoe Types
 */

// Validated input for createShoe (userId comes from the session, not the form)
export interface NewShoeInput {
    name: string;                   // the model name, e.g. "Pegasus 41"
    brand: string | null;           // null when left empty
    imageUrl: string | null;        // null: createShoe picks a random default picture
    startingDistanceMeters: number; // already converted from km to meters
}

// A shoe as shown in the shoe list
export interface ShoeListItem {
    id: string;
    name: string;
    brand: string | null;
    imageUrl: string | null;        // null shows the placeholder image
    startingDistanceMeters: number; // meters; convert to km only when displaying
    totalDistanceMeters: number;    // starting + activity distance (computed, not stored)
    isRetired: boolean;
}

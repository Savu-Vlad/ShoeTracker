"use client"

import {useState} from "react";

import ShoeForm from "./ShoeForm";

// "Add shoe" button that opens/closes the shoe form below it.
// Client component because it keeps the open/closed state and reacts to clicks.
export default function AddShoePanel() {
    const [open, setOpen] = useState(false);

    let buttonText = "Add shoe";
    if (open) {
        buttonText = "Cancel";
    }

    return (
        <div className="flex flex-col gap-3 mt-4">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="self-start cursor-pointer rounded-lg bg-[#FC5200] px-4 py-2 font-medium text-white transition hover:bg-[#E04900] active:scale-95">
                {buttonText}
            </button>

            {open && <ShoeForm />}
        </div>
    );
}

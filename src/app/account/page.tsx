import {Suspense} from "react";
import Link from "next/link";
import {verifySession} from "@/lib/auth/session";
import {getEmailSettings} from "@/lib/email/service";
import EmailForm from "@/app/account/_components/EmailForm";
import TopBar from "@/app/account/_components/TopBar";

// Loads the user's email settings. Reads the session, so it's rendered inside <Suspense>.
async function EmailSettingsSection() {
    const userId = await verifySession();
    const settings = await getEmailSettings(userId);

    // The key changes with the address, so the form starts fresh after a save or a removal
    return <EmailForm key={settings.emailAddress} settings={settings} />;
}

export default function AccountPage() {
    return (
        <div className="p-4">
            <TopBar />

            <main className="mt-6">
                <Link href="/dashboard" className="text-sm text-gray-600 hover:underline">Back to dashboard</Link>

                <h1 className="mt-3 text-lg font-medium">Settings</h1>
                <h2 className="mb-3 mt-4 font-medium">Email notifications</h2>

                <Suspense fallback={<p className="text-gray-500">Loading your settings…</p>}>
                    <EmailSettingsSection />
                </Suspense>
            </main>
        </div>
    );
}

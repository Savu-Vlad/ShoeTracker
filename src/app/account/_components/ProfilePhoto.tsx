import Image from "next/image";
import {User as UserIcon} from "lucide-react";

// Strava's CDN for profile photos; must match `images.remotePatterns` in next.config.ts
const STRAVA_PHOTO_URL_START = "https://dgalywyr863hv.cloudfront.net/";

// Square box with the Strava profile photo, or a placeholder icon when there is none.
// Athletes without a photo get "avatar/athlete/large.png" from Strava, which is not a real URL.
export default function ProfilePhoto({ photoUrl }: { photoUrl: string | null }) {
    if (photoUrl !== null && photoUrl.startsWith(STRAVA_PHOTO_URL_START)) {
        return <Image
            src={photoUrl}
            alt="Profile photo"
            width={48}
            height={48}
            className="size-12 rounded-lg object-cover"
        />;
    }

    return <div className="size-12 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500">
        <UserIcon className="size-6" />
    </div>;
}

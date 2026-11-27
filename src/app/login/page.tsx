import { Suspense } from "react";
//use "use client" only when it interacts with the browser, if not almost always be a server component





// Error codes are set by /api/auth/callback when it redirects back here,
// e.g. /login?error=access_denied
const errorMessages: Record<string, string> = {
  access_denied: "You cancelled the Strava authorization, accept it if you want to continue",
  token_exchange_failed: "Failed to connect to Strava. Try again",
  missing_scope: "Please allow access to your profile and all your activities so we can track your shoes",
  invalid_state: "Your login expired or was invalid. Try again",
};

// searchParams is the query string of the URL (the part after ?, e.g. ?error=access_denied), turned into an object { error: "access_denied" } and wrapped in a Promise, so you await it.
//     Next.js calls your page and passes it one props object with two fields: params (dynamic path parts like [id]) and searchParams.
//     PageProps<"/login"> is a TypeScript type that Next.js generates to describe that whole props object. It does nothing at runtime and only saves you writing the type yourself.
// In ({ searchParams }: PageProps<"/login">), the {} unpacks searchParams from the props object, and the type after : describes the whole object, not searchParams.
//     In LoginError, the second { searchParams: ... } is an inline object type, and PageProps<"/login">["searchParams"] means “the type of the searchParams field inside PageProps”.

async function LoginError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const query = await searchParams;
  const error = query.error;


  if (typeof error !== "string") {
    return null;
  }

  let message = errorMessages[error];
  if (message === undefined) {
    message = "An unexpected error occurred.";
  }

  return <div className="bg-red-100 text-red-800 rounded-lg px-4 py-2 text-center">{message}</div>;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
      <main className="flex items-center justify-center min-h-screen p-4 bg-[url(/ShoeTrackerImage.webp)] bg-cover bg-center">
        <div className="flex flex-col items-center gap-3 bg-white/80 p-4 rounded-xl shadow-lg max-w-sm">
          {/*Suspense renders something as a placeholder for a running request*/}
          <Suspense fallback={null}>
            <LoginError searchParams={searchParams} />
          </Suspense>

          <a className="bg-[#FC5200] text-white font-medium text-lg rounded-lg px-6 py-3 transition hover:bg-[#E04900] active:scale-95" href="/api/auth/strava">
            Connect to strava
          </a>
        </div>
      </main>
  );
}
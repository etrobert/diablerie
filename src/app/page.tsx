import { unstable_cache } from "next/cache";
import LandingPage from "@/components/LandingPage";
import MeetTheTeam from "@/components/MeetTheTeam";
import getTeam from "@/data/getTeam";

// Rendered per request: the Nix build sandbox cannot reach Contentful.
export const dynamic = "force-dynamic";

const getCachedTeam = unstable_cache(getTeam, ["team"], { revalidate: 60 });

export default async function Home() {
  const team = await getCachedTeam();

  return (
    <>
      <LandingPage />
      <MeetTheTeam team={team} />
    </>
  );
}

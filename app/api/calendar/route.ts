import { buildCalendar } from "@/lib/ics";
import { getAllFixtures } from "@/services/matches";

export async function GET() {
  const fixtures = await getAllFixtures();

  return new Response(buildCalendar(fixtures), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control":
        "public, max-age=0, s-maxage=3600, stale-while-revalidate=300",
    },
  });
}

import { findFilterOptions } from "../../../../db/destinations";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await findFilterOptions());
  } catch (error) {
    console.error("Failed to load filter options", error);

    return Response.json(
      { error: { message: "Could not load filter options" } },
      { status: 500 },
    );
  }
}

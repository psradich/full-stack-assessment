import { findDestinations } from "../../../db/destinations";
import { parseDestinationQuery } from "../../../lib/destinationQuery";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const parsed = parseDestinationQuery(new URL(request.url).searchParams);

  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));

    return Response.json(
      { error: { message: "Invalid query parameters", fields } },
      { status: 400 },
    );
  }

  try {
    const { page, pageSize } = parsed.data;
    const { rows, total } = await findDestinations(parsed.data);

    return Response.json({
      data: rows,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Failed to load destinations", error);

    return Response.json(
      { error: { message: "Could not load destinations" } },
      { status: 500 },
    );
  }
}

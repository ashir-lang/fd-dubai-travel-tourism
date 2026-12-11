import { createFileRoute, redirect } from "@tanstack/react-router";

// The old quote form moved to the step-by-step booking page; keep this path working.
export const Route = createFileRoute("/quote")({
  beforeLoad: () => {
    throw redirect({ to: "/book", statusCode: 301 });
  },
});

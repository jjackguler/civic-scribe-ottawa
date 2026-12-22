import { createFileRoute, redirect } from "@tanstack/react-router";

/** The site no longer sells advertising or sponsorships; old links go to /about. */
export const Route = createFileRoute("/advertise")({
  beforeLoad: () => { throw redirect({ to: "/about", hash: "ownership", statusCode: 301 }); },
});

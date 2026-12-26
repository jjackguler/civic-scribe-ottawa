import { useMemo } from "react";
import { handsHtml } from "@/editions/type";

/** A large heading in two hands: what a machine says or counts in cells, the rest in ink (src/editions/type.ts). */
export function Hands({ children }: { children: string }) {
  const html = useMemo(() => ({ __html: handsHtml(children) }), [children]);
  return <span dangerouslySetInnerHTML={html} />;
}

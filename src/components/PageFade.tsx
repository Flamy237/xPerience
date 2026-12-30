import { ViewTransition } from "react";

/** Fondu entre les pages (voir .page-in / .page-out dans globals.css). */
export default function PageFade({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

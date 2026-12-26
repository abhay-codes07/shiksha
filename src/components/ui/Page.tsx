import { ViewTransition, type ReactNode } from "react";

/** Wraps a screen so moving between screens glides instead of jumping. Use it in page files. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

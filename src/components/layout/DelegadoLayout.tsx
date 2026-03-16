import { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export default function DelegadoLayout({ children }: Props) {
  return <div>{children}</div>;
}

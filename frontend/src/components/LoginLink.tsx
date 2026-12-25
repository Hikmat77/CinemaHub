import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

export default function LoginLink({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const { pathname, search } = useLocation();
  return (
    <Link to="/login" state={{ from: pathname + search }} className={className}>
      {children}
    </Link>
  );
}

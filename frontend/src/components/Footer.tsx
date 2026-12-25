import { Link, useLocation } from "react-router";
import { useCity } from "../city";
import { entries, isHall, links } from "./Header";

export default function Footer() {
  const { city } = useCity();
  const { pathname } = useLocation();
  if (isHall(pathname) || entries.includes(pathname)) return null;
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-xl gap-y-sm px-lg py-lg text-body-md text-text-secondary lg:px-2xl">
        <span>CinemaHub, {city?.name ?? "Душанбе"}</span>
        <nav className="flex flex-wrap gap-x-xl" aria-label="Поёни саҳифа">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="py-md hover:text-on-background">
              {link.text}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

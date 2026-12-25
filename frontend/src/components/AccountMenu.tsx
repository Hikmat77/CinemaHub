import {
  Banknote,
  ChartColumn,
  CircleUser,
  ConciergeBell,
  CupSoda,
  KeyRound,
  LogOut,
  ScanQrCode,
  ShoppingBag,
  Ticket,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { logout } from "../api";
import { canCheck, canSell, canServe, isManager, type User } from "../user";
import ChangePassword from "./ChangePassword";
import Dialog from "./Dialog";

const item =
  "flex h-12 w-full items-center gap-md rounded-sm px-md text-label-lg hover:bg-surface-elevated";

export default function AccountMenu({ user, className }: { user: User; className: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const [changing, setChanging] = useState(false);
  const close = () => panel.current!.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="account"
        aria-label={`Профил: ${user.fullName}`}
        className={className}
      >
        <CircleUser size={20} aria-hidden />
        <span className="hidden max-w-32 truncate lg:block">{user.fullName.split(" ")[0]}</span>
      </button>
      <div
        ref={panel}
        id="account"
        popover="auto"
        className="account-panel m-auto w-[280px] max-w-[calc(100vw-32px)] rounded-md border border-border-strong bg-panel p-sm text-primary"
      >
        <div className="mb-sm border-b border-border px-md pt-sm pb-md wrap-anywhere">
          <p className="text-title-md">{user.fullName}</p>
          <p className="text-body-md text-text-secondary">{user.email}</p>
        </div>
        <Link to="/profile" onClick={close} className={item}>
          <CircleUser size={20} aria-hidden />
          Профил
        </Link>
        <Link to="/tickets" onClick={close} className={item}>
          <Ticket size={20} aria-hidden />
          Билетҳои ман
        </Link>
        <Link to="/bar" onClick={close} className={item}>
          <CupSoda size={20} aria-hidden />
          Бар
        </Link>
        <Link to="/bar/orders" onClick={close} className={item}>
          <ShoppingBag size={20} aria-hidden />
          Фармоишҳои ман
        </Link>
        {isManager(user) && (
          <Link to="/admin" onClick={close} className={item}>
            <ChartColumn size={20} aria-hidden />
            Идоракунӣ
          </Link>
        )}
        {canSell(user) && (
          <Link to="/cashier" onClick={close} className={item}>
            <Banknote size={20} aria-hidden />
            Касса
          </Link>
        )}
        {canServe(user) && (
          <Link to="/barman" onClick={close} className={item}>
            <ConciergeBell size={20} aria-hidden />
            Фармоишҳои бар
          </Link>
        )}
        {canCheck(user) && (
          <Link to="/controller" onClick={close} className={item}>
            <ScanQrCode size={20} aria-hidden />
            Санҷиши билет
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            close();
            setChanging(true);
          }}
          className={item}
        >
          <KeyRound size={20} aria-hidden />
          Иваз кардани парол
        </button>
        <button type="button" onClick={logout} className={item}>
          <LogOut size={20} aria-hidden />
          Баромадан
        </button>
      </div>
      {changing && (
        <Dialog title="Иваз кардани парол" close={() => setChanging(false)}>
          <ChangePassword email={user.email} />
        </Dialog>
      )}
    </>
  );
}

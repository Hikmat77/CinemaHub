import { getAll, send } from "./api";
import { isAdmin, type User } from "./user";

export type Person = User & {
  birthDate: string | null;
  isActive: boolean;
  bookingBlockedUntil: string | null;
  createdAt: string;
};
export type Employee = {
  id: number;
  userId: number;
  fullName: string;
  roles: string[];
  cinemaId: number;
  cinemaName: string;
  position: string;
  hiredAt: string;
  isActive: boolean;
};

export const roleNames: Record<string, string> = {
  SuperAdmin: "Супер-админ",
  Admin: "Админ",
  Manager: "Менеҷер",
  Cashier: "Кассир",
  Controller: "Контролёр",
  BarEmployee: "Корманди бар",
  Customer: "Тамошобин",
};
export const roleOf = ({ roles }: Pick<User, "roles">) => roles[0] ?? "";
export const isSuper = ({ roles }: Pick<User, "roles">) => roles.includes("SuperAdmin");
export const canManage = (me: User, person: Person) => isSuper(me) || !isAdmin(person);

export async function findEmployee({ id, cinemaId }: Person) {
  if (!cinemaId) return null;
  const employees = await getAll<Employee>(`employees?cinemaId=${cinemaId}`);
  return employees.find(({ userId }) => userId === id) ?? null;
}

export async function setActive(person: Person, isActive: boolean) {
  const employee = isActive ? null : await findEmployee(person);
  if (employee) await send("DELETE", `employees/${employee.id}`);
  else await send("PATCH", `users/${person.id}/active`, { isActive });
}

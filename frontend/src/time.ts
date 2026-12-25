const weekdays = ["Якшанбе", "Душанбе", "Сешанбе", "Чоршанбе", "Панҷшанбе", "Ҷумъа", "Шанбе"];
export const shortDays = ["Дш", "Сш", "Чш", "Пш", "Ҷм", "Шб", "Яш"];
const months = [
  "январ",
  "феврал",
  "март",
  "апрел",
  "май",
  "июн",
  "июл",
  "август",
  "сентябр",
  "октябр",
  "ноябр",
  "декабр",
];
const timeZone = "Asia/Dushanbe";
const day = new Intl.DateTimeFormat("ru", {
  timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("ru", { timeZone, hour: "2-digit", minute: "2-digit" });

export const dateOfMoment = (moment: string) => day.format(new Date(moment));
export function dayOf(moment: string) {
  const date = day.format(new Date(moment));
  if (date === day.format(Date.now())) return "Имрӯз";
  if (date === day.format(Date.now() + 86_400_000)) return "Фардо";
  return date;
}
export const timeOf = (moment: string) => time.format(new Date(moment));
export const dateOf = (date: string) => date.split("-").reverse().join(".");
export const hoursOf = ({ startsAt, endsAt }: { startsAt: string; endsAt: string }) =>
  `${timeOf(startsAt)} – ${timeOf(endsAt)}`;
export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
export const isoOf = (moment: string) => dateOfMoment(moment).split(".").reverse().join("-");
export const localOf = (moment: string) => `${isoOf(moment)}T${timeOf(moment)}`;

export function dayParts(date: string) {
  const [number, month, year] = date.split(".").map(Number);
  const start = new Date(Date.UTC(year, month - 1, number));
  const near = dayOf(start.toISOString());
  return {
    weekday: near === date ? weekdays[start.getUTCDay()] : near,
    number,
    month: months[month - 1],
  };
}

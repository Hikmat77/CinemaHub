type Response<T> = {
  success: boolean;
  message: string;
  data: T | null;
  totalPages?: number;
  totalCount?: number;
};
export type Page<T> = { items: T[]; totalPages: number; totalCount: number };

export type City = { id: number; name: string };
export type Cinema = {
  id: number;
  cityId: number;
  name: string;
  address: string;
  phone: string;
  opensAt: string;
  closesAt: string;
  isActive: boolean;
};
export type Genre = { id: number; name: string };
export type Movie = {
  id: number;
  title: string;
  description: string | null;
  trailerUrl: string | null;
  director: string | null;
  language: string;
  posterUrl: string | null;
  durationMinutes: number;
  ageLimit: number;
  releaseDate: string;
  status: "ComingSoon" | "NowShowing" | "Finished";
  rating: number;
  genres: Genre[];
};
export type HallInfo = {
  id: number;
  cinemaId: number;
  name: string;
  type: "Standard" | "Vip" | "ThreeD";
  rowsCount: number;
  seatsPerRow: number;
  isActive: boolean;
};
export type HallSeat = {
  id: number;
  row: number;
  number: number;
  type: "Standard" | "Vip";
  isBroken: boolean;
};
export type Showtime = {
  id: number;
  movieId: number;
  movieTitle: string;
  cinemaName: string;
  hallId: number;
  hallName: string;
  hallType: HallInfo["type"];
  startsAt: string;
  endsAt: string;
  basePrice: number;
  discountPercent: number;
  status: "Scheduled" | "Cancelled";
};
export type Seat = {
  seatId: number;
  row: number;
  number: number;
  type: "Standard" | "Vip";
  state: "Free" | "Held" | "Sold" | "Broken";
  price: number;
};
export type SeatPlan = { rowsCount: number; seatsPerRow: number; seats: Seat[] };
export type Booking = {
  id: number;
  showtimeId: number;
  roomId: number | null;
  userId: number | null;
  cashierUserId: number | null;
  movieTitle: string;
  cinemaName: string;
  hallName: string;
  startsAt: string;
  status: "Pending" | "Paid" | "Cancelled" | "Expired";
  expiresAt: string;
  totalPrice: number;
  promoDiscount: number;
  bonusUsed: number;
  finalPrice: number;
  seats: Pick<Seat, "seatId" | "row" | "number">[];
};
export type Notification = {
  id: number;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
};
export type Loyalty = {
  balance: number;
  totalSpent: number;
  level: "Bronze" | "Silver" | "Gold" | "Platinum";
  bonusPercent: number;
};

export type BonusChange = {
  id: number;
  type: "Earn" | "Spend" | "Return";
  amount: number;
  bookingId: number | null;
  ticketId: number | null;
  createdAt: string;
};
export type PromoCode = {
  id: number;
  code: string;
  discountPercent: number;
  validFrom: string;
  validTo: string;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
};
export type PriceRule = {
  id: number;
  name: string;
  cinemaId: number | null;
  cinemaName: string | null;
  days: string;
  fromTime: string | null;
  toTime: string | null;
  seatType: "Standard" | "Vip" | null;
  percent: number;
  isActive: boolean;
};
export type Payment = {
  id: number;
  purpose: "Booking" | "ScreeningPledge" | "TicketListing" | "FoodOrder";
  referenceId: number;
  cinemaName: string;
  userId: number | null;
  amount: number;
  refundedAmount: number;
  method: "TestCard" | "Cash";
  paidAt: string;
};
export type Revenue = {
  from: string;
  to: string;
  paid: number;
  refunded: number;
  net: number;
  days: { date: string; net: number }[];
};
export type TopMovie = { movieId: number; title: string; ticketsSold: number; revenue: number };
export type Occupancy = {
  hallId: number;
  hallName: string;
  cinemaName: string;
  showtimes: number;
  totalSeats: number;
  soldSeats: number;
  percent: number;
};
export type CashierSales = {
  cashierUserId: number;
  fullName: string;
  bookings: number;
  net: number;
};
export type AuditLog = {
  id: number;
  userId: number | null;
  userFullName: string | null;
  action: "Create" | "Update" | "Delete";
  entityName: string;
  entityId: number;
  oldValues: string | null;
  newValues: string | null;
  createdAt: string;
};

export type WaitlistEntry = { id: number; showtimeId: number; status: "Waiting" | "Notified" };
export type Review = {
  id: number;
  userId: number;
  userName: string;
  score: number;
  text: string | null;
  createdAt: string;
};

export type Ticket = {
  id: number;
  code: string;
  showtimeId: number;
  movieTitle: string;
  cinemaName: string;
  hallName: string;
  startsAt: string;
  endsAt: string;
  row: number;
  number: number;
  pricePaid: number;
  status: "Active" | "Listed" | "Used" | "Cancelled";
  usedAt: string | null;
};
export type Listing = {
  id: number;
  ticketId: number;
  movieTitle: string;
  cinemaId: number;
  cinemaName: string;
  hallName: string;
  startsAt: string;
  row: number;
  number: number;
  seatType: Seat["type"];
  price: number;
  originalPrice: number;
  sellerId: number;
  status: "Open" | "Sold" | "Cancelled" | "Expired";
};

export type Product = {
  id: number;
  name: string;
  category: "Popcorn" | "Drink" | "Snack" | "Combo";
  price: number;
  stock: number;
  isActive: boolean;
};
export type FoodOrder = {
  id: number;
  cinemaId: number;
  cinemaName: string;
  pickupCode: string | null;
  total: number;
  status: "New" | "Paid" | "Ready" | "PickedUp" | "Cancelled";
  createdAt: string;
  items: { productId: number; name: string; quantity: number; price: number }[];
};

export type Overview = {
  date: string;
  todayRevenue: number;
  monthRevenue: number;
  ticketsSoldToday: number;
  showtimesToday: number;
  occupancyToday: number;
};

export type RoomStatus = "Voting" | "Booking" | "Closed";
export type RoomSummary = {
  id: number;
  code: string;
  name: string;
  ownerId: number;
  status: RoomStatus;
  membersCount: number;
};
export type Member = {
  userId: number;
  fullName: string;
  isOwner: boolean;
  hasVoted: boolean;
  hasSeats: boolean;
  hasPaid: boolean;
  seats: string[];
};
export type RoomOption = {
  id: number;
  showtimeId: number;
  movieTitle: string;
  cinemaName: string;
  hallName: string;
  startsAt: string;
  votes: number;
};
export type Room = {
  id: number;
  code: string;
  name: string;
  ownerId: number;
  status: RoomStatus;
  selectedShowtimeId: number | null;
  myVoteOptionId: number | null;
  members: Member[];
  options: RoomOption[];
};

export type ScreeningStatus = "Proposed" | "Collecting" | "Confirmed" | "Failed" | "Rejected";
export type Screening = {
  id: number;
  movieId: number;
  movieTitle: string;
  cinemaId: number;
  cinemaName: string;
  startsAt: string;
  hallName: string | null;
  pricePerSeat: number | null;
  minSeats: number | null;
  collectedSeats: number;
  deadline: string | null;
  status: ScreeningStatus;
  showtimeId: number | null;
};
export type MyPledge = {
  id: number;
  screeningId: number;
  movieTitle: string;
  cinemaName: string;
  startsAt: string;
  screeningStatus: ScreeningStatus;
  seatsCount: number;
  amount: number;
  status: "Active" | "Converted" | "Refunded";
};

export type Tokens = { accessToken: string; refreshToken: string };

const readTokens = () => JSON.parse(localStorage.getItem("tokens") ?? "null") as Tokens | null;
export const isLoggedIn = () => !!readTokens();

export function saveTokens(tokens: Tokens | null) {
  if (tokens) localStorage.setItem("tokens", JSON.stringify(tokens));
  else localStorage.removeItem("tokens");
}

export type Shift = {
  id: number;
  employeeId: number;
  employeeName: string;
  cinemaId: number;
  startsAt: string;
  endsAt: string;
  comment: string | null;
};

let drift = 0;
export const serverNow = () => Date.now() + drift;

async function call<T>(path: string, init?: RequestInit) {
  const response = await fetch(`/api/${path}`, init).catch(() => null);
  const date = response?.headers.get("date");
  if (date) drift = Date.parse(date) - Date.now();
  const body: Response<T> | null = await response?.json().catch(() => null);
  return { status: response?.status, body };
}

function authorized<T>(path: string, tokens: Tokens | null, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  if (tokens) headers.set("Authorization", `Bearer ${tokens.accessToken}`);
  return call<T>(path, { ...init, headers });
}

function refresh(old: Tokens) {
  return navigator.locks.request("tokens", async () => {
    const tokens = readTokens();
    if (tokens?.accessToken !== old.accessToken) return;
    const { status, body } = await call<Tokens>("auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    if (body?.data) return saveTokens(body.data);
    if (status !== 401) return;
    saveTokens(null);
    dispatchEvent(new Event("login"));
  });
}

async function request<T>(path: string, init?: RequestInit) {
  const tokens = readTokens();
  let { status, body } = await authorized<T>(path, tokens, init);
  if (status === 401 && tokens) {
    await refresh(tokens);
    ({ status, body } = await authorized<T>(path, readTokens(), init));
  }
  if (!body?.success || body.data === null)
    throw Object.assign(
      new Error(body?.message || "Сервер ҷавоб намедиҳад. Баъдтар боз кӯшиш кунед."),
      { status },
    );
  return { data: body.data, totalPages: body.totalPages ?? 1, totalCount: body.totalCount ?? 0 };
}

export async function get<T>(path: string) {
  return (await request<T>(path)).data;
}

export async function send<T>(method: string, path: string, body?: object) {
  const init = {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
  return (await request<T>(path, init)).data;
}

export async function logout() {
  const refreshToken = readTokens()?.refreshToken;
  saveTokens(null);
  await call("auth/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  location.assign("/");
}

export async function getPage<T>(path: string): Promise<Page<T>> {
  const { data, ...totals } = await request<T[]>(path);
  return { items: data, ...totals };
}

export async function getAll<T>(path: string) {
  const load = (page: number) =>
    getPage<T>(`${path}${path.includes("?") ? "&" : "?"}pageSize=100&pageNumber=${page}`);
  const first = await load(1);
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) => load(index + 2)),
  );
  return [first, ...rest].flatMap(({ items }) => items);
}

export async function getShowtimes(cityId?: number, movieId?: number) {
  const cinemas = await get<Cinema[]>(`cinemas?cityId=${cityId ?? ""}`);
  const showtimes = await Promise.all(
    cinemas
      .filter((cinema) => cinema.isActive)
      .map(({ id }) => getAll<Showtime>(`showtimes?cinemaId=${id}&movieId=${movieId ?? ""}`)),
  );
  return showtimes
    .flat()
    .filter(({ startsAt }) => Date.parse(startsAt) > Date.now())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

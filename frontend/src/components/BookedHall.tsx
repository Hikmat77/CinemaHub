import { get, type Booking, type SeatPlan, type Showtime } from "../api";
import { useLoad } from "../load";
import MiniHall, { wide } from "./MiniHall";

export default function BookedHall({ booking }: { booking: Booking }) {
  const { showtimeId, seats } = booking;
  const { data, loading } = useLoad(
    () =>
      Promise.all([
        get<Showtime>(`showtimes/${showtimeId}`),
        get<SeatPlan>(`bookings/seat-map?showtimeId=${showtimeId}`),
      ]),
    [showtimeId],
  );

  return (
    <div className="lg:sticky lg:top-[104px] lg:self-start">
      {data ? (
        <MiniHall
          banner
          showtime={data[0]}
          plan={data[1]}
          chosen={data[1].seats.filter(({ seatId }) =>
            seats.some((seat) => seat.seatId === seatId),
          )}
        />
      ) : (
        loading && (
          <div
            role="status"
            aria-label="Бор мешавад"
            className={`${wide} animate-pulse bg-panel lg:aspect-auto lg:h-[480px] lg:max-h-none lg:rounded-lg`}
          />
        )
      )}
    </div>
  );
}

type Props = { opened?: () => void };

export default function Doors({ opened }: Props) {
  return (
    <div aria-hidden className="doors">
      <div
        className={opened ? "doors-scene doors-open" : "doors-scene"}
        onAnimationEnd={({ animationName }) => animationName === "doors-walk" && opened?.()}
      >
        <img src="/doors.jpg" alt="" className="size-full" />
        <span className="doors-sign">CinemaHub</span>
        <div className="doors-hall">
          <div className="door door-left" />
          <div className="door door-right" />
        </div>
      </div>
    </div>
  );
}

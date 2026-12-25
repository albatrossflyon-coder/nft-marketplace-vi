import { useEffect, useState } from "react";

const CountdownTimer = ({ expiryDate }) => {
  const calcTimeLeft = () => {
    const diff = new Date(expiryDate) - new Date();
    if (!Number.isFinite(diff) || diff <= 0) return null;
    return {
      h: Math.floor((diff / 3600000) % 24),
      m: Math.floor((diff / 60000) % 60),
      s: Math.floor((diff / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calcTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(calcTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [expiryDate]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!timeLeft) return null;
  return (
    <div className="de_countdown">
      {String(timeLeft.h).padStart(2, "0")}h{" "}
      {String(timeLeft.m).padStart(2, "0")}m{" "}
      {String(timeLeft.s).padStart(2, "0")}s
    </div>
  );
};

export default CountdownTimer;

import { useEffect, useState } from 'react';

const CountdownTimer = ({ initialSeconds = 300, onExpire }) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [secondsLeft > 0]);

  useEffect(() => {
    if (secondsLeft === 0 && onExpire) {
      onExpire();
    }
  }, [secondsLeft, onExpire]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className={`countdown-box ${secondsLeft <= 60 ? 'countdown-urgent' : ''}`}>
      <span>Thời gian chọn ghế</span>
      <strong className="countdown-time">
        {minutes}:{seconds}
      </strong>
    </div>
  );
};

export default CountdownTimer;

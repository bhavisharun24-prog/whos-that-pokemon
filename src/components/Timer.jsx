import { useState, useEffect, useRef } from 'react';
import './Timer.css';

export default function Timer({ duration, active, onEnd }) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const intervalRef = useRef(null);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (!active) {
      clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setTimeout(() => onEndRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [active]);

  const pct = (timeLeft / duration) * 100;
  const isUrgent = timeLeft <= 3;
  const isDanger = timeLeft <= 5;

  // Stroke dash for circle
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (pct / 100) * circumference;

  return (
    <div className={`timer-wrapper ${isUrgent ? 'urgent' : isDanger ? 'danger' : ''}`}>
      <svg className="timer-ring" width="80" height="80" viewBox="0 0 80 80">
        {/* Background track */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="6"
        />
        {/* Progress arc */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke={isUrgent ? '#FF3333' : isDanger ? '#FF8800' : '#28A745'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${strokeDash} ${circumference}`}
          strokeDashoffset="0"
          transform="rotate(-90 40 40)"
          style={{ transition: 'stroke-dasharray 0.9s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div className="timer-number" aria-label={`${timeLeft} seconds remaining`}>
        {timeLeft}
      </div>
    </div>
  );
}

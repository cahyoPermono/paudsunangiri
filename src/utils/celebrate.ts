import confetti from 'canvas-confetti';

export function burstCelebration(x = 0.5, y = 0.6) {
  confetti({
    particleCount: 55,
    spread: 75,
    origin: { x, y },
    colors: ['#10b981', '#fbbf24', '#38bdf8', '#fb7185', '#a78bfa'],
    disableForReducedMotion: true,
  });
}

export function smallSparkle(x = 0.5, y = 0.5) {
  confetti({
    particleCount: 22,
    spread: 50,
    startVelocity: 25,
    origin: { x, y },
    colors: ['#fbbf24', '#34d399', '#60a5fa'],
    disableForReducedMotion: true,
  });
}

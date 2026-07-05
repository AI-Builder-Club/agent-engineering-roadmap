import { useEffect, useState } from "react";
import { Text } from "ink";

const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const INTERVAL_MS = 80;

interface SpinnerProps {
  label?: string;
}

/**
 * Braille spinner. State changes every 80ms, React re-renders,
 * Ink rewrites exactly one character in the terminal.
 */
export function Spinner({ label = "Thinking..." }: SpinnerProps) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((prev) => (prev + 1) % FRAMES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return (
    <Text>
      <Text color="cyan">{FRAMES[frame]}</Text>
      <Text dimColor> {label}</Text>
    </Text>
  );
}

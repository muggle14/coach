import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface VUMeterProps {
  isActive: boolean;
  className?: string;
}

export function VUMeter({ isActive, className }: VUMeterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const levelRef = useRef<number>(0);

  useEffect(() => {
    if (!isActive) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      // Simulate audio levels
      if (isActive) {
        levelRef.current = Math.random() * 0.8 + 0.2;
      } else {
        levelRef.current = Math.max(0, levelRef.current - 0.1);
      }

      const width = canvas.width;
      const height = canvas.height;
      const barCount = 12;
      const barWidth = (width - (barCount - 1) * 2) / barCount;
      const activeCount = Math.floor(levelRef.current * barCount);

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 2);
        const barHeight = height * (0.3 + (i / barCount) * 0.7);
        const y = (height - barHeight) / 2;

        // Color gradient based on level
        let color;
        if (i < activeCount) {
          if (i < barCount * 0.6) {
            color = "hsl(var(--success))"; // Green
          } else if (i < barCount * 0.8) {
            color = "hsl(var(--warning))"; // Yellow
          } else {
            color = "hsl(var(--destructive))"; // Red
          }
        } else {
          color = "hsl(var(--border))"; // Gray
        }

        ctx.fillStyle = color;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={24}
      className={cn("rounded", className)}
    />
  );
}

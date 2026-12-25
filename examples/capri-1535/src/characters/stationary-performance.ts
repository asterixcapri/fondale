import { uniformGrid } from "fondale";

// Each stationary character has one painted view, shared across all Facings.
export function stationaryPerformance(
  idle: string,
  speaking: string,
  frameWidth: number,
  frameHeight: number,
) {
  function animation(image: string, count: number) {
    const sheet = {
      image,
      frames: uniformGrid({ frameWidth, frameHeight, columns: count, count }),
    };
    return {
      sheets: { left: sheet, right: sheet, front: sheet, back: sheet },
      timing: { framesPerSecond: 8, loop: true },
    };
  }

  return {
    animations: { idle: animation(idle, 32), speaking: animation(speaking, 24) },
    roles: { default: "idle", speaking: "speaking" },
  } as const;
}

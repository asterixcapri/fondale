import { uniformGrid } from "fondale";

export function motion(
  image: string, frameWidth: number, frameHeight: number, columns: number,
  count: number, framesPerSecond: number, loop = false,
) {
  return {
    sheet: { image, frames: uniformGrid({ frameWidth, frameHeight, columns, count }) },
    timing: { framesPerSecond, loop },
  };
}

export function still(animation: ReturnType<typeof motion>, index: number) {
  const { image, frames } = animation.sheet;
  return { sheet: { image, frames: [frames[index]!] }, timing: { framesPerSecond: 1, loop: true } };
}

// An inventory command consumes the item before its Sequence starts. Its temporary
// presentation shares the Object's action sheet and rests on the blank final cell.
export function gesture(image: string, count: number, fps: number) {
  const sheet = motion(image, 128, 96, 7, count + 1, fps);
  const action = { ...sheet, sheet: { image, frames: sheet.sheet.frames.slice(0, count) } };
  return {
    animations: { idle: still(sheet, count), action },
    roles: { default: "idle" },
    visualAnchor: { x: 64, y: 80 },
  };
}

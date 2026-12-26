const entries = value => Object.entries(value ?? {});

export function clipsOf(entity) {
  return entries(entity.appearances).flatMap(([appearance, definition]) =>
    entries(definition.animations).map(([name, animation]) => ({
      appearance, name, animation, anchor: definition.visualAnchor,
      defaultRole: appearance === entity.initialAppearance && name === definition.roles?.default,
    })));
}

export function catalog(project) {
  const groups = { personaggi: [], oggetti: [], scenari: [] };
  for (const [group, dictionary] of [["personaggi", project.characters], ["oggetti", project.objects]]) {
    for (const [id, entity] of entries(dictionary)) {
      const clips = clipsOf(entity);
      if (clips.length) groups[group].push({ id, entity, clips, scene: entity.initialScene });
    }
  }
  for (const [scene, definition] of entries(project.scenes)) {
    const clips = entries(definition.scenery).flatMap(([id, entity]) =>
      clipsOf(entity).map(clip => ({ ...clip, id, entity })));
    if (!clips.length) {
      const { width, height } = definition.size;
      clips.push({
        appearance: scene, name: "background", defaultRole: true,
        animation: {
          sheet: { image: definition.background, frames: [{ x: 0, y: 0, width, height }] },
          timing: { framesPerSecond: 1 },
        },
      });
    }
    groups.scenari.push({ id: scene, scene, clips });
  }
  return groups;
}

export function sheetOf(clip, facing) {
  const { sheet, sheets } = clip.animation;
  return sheet ?? sheets[facing] ?? Object.values(sheets)[0];
}

export function frameAt(clip, seconds, facing) {
  const { timing } = clip.animation;
  const { frames } = sheetOf(clip, facing);
  const i = Math.floor(seconds * timing.framesPerSecond + 1e-8);
  return frames[timing.loop ? i % frames.length : Math.min(i, frames.length - 1)];
}

// A scene inspection can play sibling layers triggered by the same cue. It never
// runs story operations or guesses where an actor moves during a Sequence.
export function companions(project, scene, selected) {
  for (const sequence of Object.values(project.sequences ?? {})) {
    if (sequence.scene !== scene) continue;
    for (const { directions } of sequence.steps) {
      if (!directions) continue;
      const matches = directions.filter(d => d.type === "animation" && d.subject.kind === "scenery");
      const source = matches.find(d => d.subject.scenery === selected.id && d.animation === selected.name);
      if (source) return matches.filter(d =>
        d !== source && d.startAfter?.cue === source.startAfter?.cue &&
        d.startAfter?.direction === source.startAfter?.direction);
    }
  }
  return [];
}

export function perspective(scene, y) {
  const stops = scene.perspectiveScale ?? [];
  if (!stops.length) return 1;
  if (y <= stops[0].y) return stops[0].scale;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (y <= b.y) return a.scale + (b.scale - a.scale) * (y - a.y) / (b.y - a.y);
  }
  return stops.at(-1).scale;
}

// When a different appearance is installed later, use its authored destination
// instead of drawing the installed asset at its initial (loose) location.
export function placement(project, id, appearance) {
  for (const sequence of Object.values(project.sequences ?? {})) {
    for (const step of sequence.steps) {
      const match = step.operations?.find(op => op.type === "place-object" &&
        op.object === id && op.appearance === appearance);
      if (match) return match;
    }
  }
}

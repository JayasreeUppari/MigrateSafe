// Groups resources that depend on each other in a loop (Tarjan's algorithm).
// The groups come out dependency-first: a group is listed after everything it depends on.
function findGroups(ids, targets) {
  const index = new Map();
  const low = new Map();
  const stack = [];
  const onStack = new Set();
  const groups = [];

  const visit = (id) => {
    index.set(id, index.size);
    low.set(id, index.get(id));
    stack.push(id);
    onStack.add(id);

    for (const next of targets.get(id)) {
      if (!index.has(next)) {
        visit(next);
        low.set(id, Math.min(low.get(id), low.get(next)));
      } else if (onStack.has(next)) {
        low.set(id, Math.min(low.get(id), index.get(next)));
      }
    }

    if (low.get(id) === index.get(id)) {
      const group = [];
      let member;
      do {
        member = stack.pop();
        onStack.delete(member);
        group.push(member);
      } while (member !== id);
      groups.push(group);
    }
  };

  ids.forEach((id) => { if (!index.has(id)) visit(id); });
  return groups;
}

// A dependency "source depends on target" means the target is moved first.
function planMigration(ids, dependencies) {
  const targets = new Map(ids.map((id) => [id, []]));
  dependencies.forEach((d) => {
    const source = String(d.sourceId);
    const target = String(d.targetId);
    if (targets.has(source) && targets.has(target)) targets.get(source).push(target);
  });

  const groups = findGroups(ids, targets);
  const waveOf = new Map();
  const waves = [];

  for (const group of groups) {
    let wave = 0;
    group.forEach((id) => targets.get(id).forEach((t) => {
      if (!group.includes(t)) wave = Math.max(wave, waveOf.get(t) + 1);
    }));
    group.forEach((id) => waveOf.set(id, wave));
    (waves[wave] = waves[wave] || []).push(...group);
  }

  return { waves, cycles: groups.filter((g) => g.length > 1) };
}

module.exports = { planMigration };

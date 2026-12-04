// Finds participants who may be the same person who joined twice (from
// another browser, after losing access...). Only a hint for the organizer.

function normalize(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Same name, or one name is the other plus more words ("Bia" / "Bia de novo",
// "João" / "joao silva").
function similar(a: string, b: string) {
  if (!a || !b) return false;
  if (a === b) return true;
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  return longer.startsWith(shorter + " ");
}

// Groups of members (by id) with similar names; each group has 2+ members.
export function similarNameGroups<T extends { uid: string; name: string }>(
  members: T[]
): T[][] {
  const normalized = members.map((member) => normalize(member.name));
  const groupOf = new Map<number, number>();
  const groups: T[][] = [];

  members.forEach((member, i) => {
    for (let j = 0; j < i; j++) {
      if (!similar(normalized[i], normalized[j])) continue;
      const existing = groupOf.get(j);
      if (existing !== undefined) {
        if (!groupOf.has(i)) {
          groups[existing].push(member);
          groupOf.set(i, existing);
        }
      } else if (groupOf.has(i)) {
        groups[groupOf.get(i)!].push(members[j]);
        groupOf.set(j, groupOf.get(i)!);
      } else {
        groups.push([members[j], member]);
        groupOf.set(j, groups.length - 1);
        groupOf.set(i, groups.length - 1);
      }
    }
  });

  return groups;
}

import Fuse from "fuse.js";

export const getRelatedNotes = (noteIds, notesSource = []) => {
  if (!noteIds || noteIds.length === 0) {
    return [];
  }

  const idSet = new Set(noteIds);
  return notesSource.filter((note) => idSet.has(note.id));
};

export const getFilteredNotes = (
  allNotes,
  searchQuery,
  activeType,
  activeTag
) => {
  let filteredNotes = [...allNotes];

  if (activeType && activeType !== "all") {
    filteredNotes = filteredNotes.filter(
      (note) => (note.type || "").toLowerCase() === activeType
    );
  }

  if (activeTag) {
    filteredNotes = filteredNotes.filter((note) =>
      (note.tags || []).includes(activeTag)
    );
  }

  const trimmedQuery = searchQuery.trim();
  if (!trimmedQuery) {
    return filteredNotes;
  }

  const notesWithPreview = filteredNotes.map((note) => ({
    ...note,
    contentPreview: (note.content || "").slice(0, 300),
  }));

  const fuse = new Fuse(notesWithPreview, {
    keys: ["title", "topic", "tags", "contentPreview"],
    threshold: 0.35,
    includeScore: false,
  });

  return fuse.search(trimmedQuery).map(({ item }) => {
    const { contentPreview, ...rest } = item;
    return rest;
  });
};

export const groupBySubjectAndTopic = (
  notesToGroup = [],
  subjectsSource = []
) => {
  const subjectsSorted = [...subjectsSource].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const groups = subjectsSorted.map((subject) => ({
    subject: {
      id: subject.id,
      name: subject.name,
      description: subject.description,
    },
    topics: {},
  }));

  const groupMap = new Map(
    groups.map((group) => [group.subject.id, group])
  );

  notesToGroup.forEach((note) => {
    const group = groupMap.get(note.subjectId);
    if (!group) {
      return;
    }

    if (!group.topics[note.topic]) {
      group.topics[note.topic] = [];
    }

    group.topics[note.topic].push({
      id: note.id,
      title: note.title,
      type: note.type,
      tags: note.tags,
      createdAt: note.createdAt,
    });
  });

  groups.forEach((group) => {
    Object.keys(group.topics).forEach((topic) => {
      group.topics[topic]
        .sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""))
        .forEach((note) => {
          delete note.createdAt;
        });
    });
  });

  return groups.filter((group) => Object.keys(group.topics).length > 0);
};

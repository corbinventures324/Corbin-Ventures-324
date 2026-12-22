"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type TreeMember = {
  id: string;
  preferred_name: string | null;
  display_name: string | null;
  generation_label: string | null;
  family_branch: string | null;
  directory_visibility: boolean;
};

export type TreeRelationship = {
  id: string;
  person_id: string;
  related_person_id: string;
  relationship_type: string;
  status: string;
};

type PositionedMember = TreeMember & { generation: number | null };

const relationshipOffset: Record<string, number> = {
  parent: -1,
  adoptive_parent: -1,
  child: 1,
  adopted_child: 1,
  grandparent: -2,
  grandchild: 2,
  aunt_uncle: -1,
  niece_nephew: 1,
  sibling: 0,
  spouse: 0,
  cousin: 0,
  guardian: 0,
  other: 0
};

const displayName = (member: TreeMember) =>
  member.preferred_name?.trim() || member.display_name?.trim() || "Family member";

function buildGenerations(members: TreeMember[], relationships: TreeRelationship[], rootId: string) {
  const levels = new Map<string, number>([[rootId, 0]]);
  const graph = new Map<string, Array<{ id: string; offset: number }>>();

  for (const relationship of relationships) {
    const offset = relationshipOffset[relationship.relationship_type] ?? 0;
    const forward = graph.get(relationship.person_id) ?? [];
    forward.push({ id: relationship.related_person_id, offset });
    graph.set(relationship.person_id, forward);

    const reverse = graph.get(relationship.related_person_id) ?? [];
    reverse.push({ id: relationship.person_id, offset: -offset });
    graph.set(relationship.related_person_id, reverse);
  }

  const queue = [rootId];
  while (queue.length) {
    const currentId = queue.shift()!;
    const currentLevel = levels.get(currentId)!;
    for (const edge of graph.get(currentId) ?? []) {
      if (!levels.has(edge.id)) {
        levels.set(edge.id, currentLevel + edge.offset);
        queue.push(edge.id);
      }
    }
  }

  return members.map(member => ({
    ...member,
    generation: levels.has(member.id) ? levels.get(member.id)! : null
  }));
}

const generationTitle = (generation: number) => {
  if (generation === 0) return "Your generation";
  if (generation < 0) return `${Math.abs(generation)} generation${generation < -1 ? "s" : ""} before`;
  return `${generation} generation${generation > 1 ? "s" : ""} after`;
};

export default function FamilyTreeExplorer({
  currentUserId,
  members,
  relationships
}: {
  currentUserId: string;
  members: TreeMember[];
  relationships: TreeRelationship[];
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"tree" | "list">("tree");
  const [selectedId, setSelectedId] = useState(currentUserId);
  const [showUnlinked, setShowUnlinked] = useState(true);

  const positioned = useMemo(
    () => buildGenerations(members, relationships, currentUserId),
    [members, relationships, currentUserId]
  );

  const filtered = positioned.filter(member =>
    displayName(member).toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
    (member.family_branch ?? "").toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
    (member.generation_label ?? "").toLocaleLowerCase().includes(query.toLocaleLowerCase())
  );

  const generations = [...new Set(filtered
    .filter(member => member.generation !== null)
    .map(member => member.generation as number))]
    .sort((a, b) => a - b);

  const unlinked = filtered.filter(member => member.generation === null);
  const selected = positioned.find(member => member.id === selectedId) ?? null;
  const selectedConnections = selected
    ? relationships.filter(r => r.person_id === selected.id || r.related_person_id === selected.id)
    : [];

  const connectedCount = positioned.filter(member => member.generation !== null).length;
  const confirmedCount = relationships.length;

  return (
    <section className="cv-family-tree-explorer" aria-label="Interactive family tree">
      <div className="cv-tree-overview">
        <div><span className="cv-tree-kicker">THE FAMILY STORY, CONNECTED</span><strong>{members.length}</strong><small>visible profiles</small></div>
        <div><span className="cv-tree-kicker">CONNECTED TO YOUR BRANCH</span><strong>{connectedCount}</strong><small>profiles in your connected tree</small></div>
        <div><span className="cv-tree-kicker">CONFIRMED CONNECTIONS</span><strong>{confirmedCount}</strong><small>reviewed relationship records</small></div>
      </div>

      <div className="cv-tree-toolbar">
        <label className="cv-tree-search">
          <span className="sr-only">Search family members</span>
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find someone in the family..." />
          {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button> : null}
        </label>
        <div className="cv-tree-view-toggle" role="group" aria-label="Family tree view">
          <button type="button" className={view === "tree" ? "is-active" : ""} onClick={() => setView("tree")}>Tree view</button>
          <button type="button" className={view === "list" ? "is-active" : ""} onClick={() => setView("list")}>People list</button>
        </div>
      </div>

      <div className="cv-tree-legend">
        <span><i className="cv-tree-dot cv-tree-dot-current" /> Your profile</span>
        <span><i className="cv-tree-dot cv-tree-dot-confirmed" /> Confirmed family profile</span>
        <span><i className="cv-tree-dot cv-tree-dot-unlinked" /> Not yet connected</span>
        <span className="cv-tree-legend-note">Only confirmed relationships create branches.</span>
      </div>

      {view === "tree" ? (
        <div className="cv-tree-canvas" aria-label="Family members grouped by generation">
          {generations.length ? generations.map(generation => {
            const group = filtered.filter(member => member.generation === generation);
            return (
              <section className="cv-tree-generation" key={generation}>
                <div className="cv-tree-generation-heading">
                  <span>{generationTitle(generation)}</span>
                  <small>{group.length} {group.length === 1 ? "person" : "people"}</small>
                </div>
                <div className="cv-tree-generation-members">
                  {group.map(member => (
                    <button
                      type="button"
                      key={member.id}
                      className={"cv-tree-person" + (member.id === currentUserId ? " is-current" : "") + (member.id === selectedId ? " is-selected" : "")}
                      onClick={() => setSelectedId(member.id)}
                    >
                      <span className="cv-tree-avatar">{displayName(member).slice(0, 1).toUpperCase()}</span>
                      <span className="cv-tree-person-copy"><strong>{displayName(member)}</strong><small>{member.family_branch || member.generation_label || (member.id === currentUserId ? "You" : "Family member")}</small></span>
                      <span className="cv-tree-person-arrow" aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>
              </section>
            );
          }) : (
            <div className="cv-tree-empty">
              <span className="cv-tree-empty-mark">C</span>
              <h2>Your family tree starts here.</h2>
              <p>Add the first confirmed family connections to begin seeing generations take shape. You can start with a parent, child, sibling or spouse.</p>
              <Link href="/family">Add a family connection <span aria-hidden="true">→</span></Link>
            </div>
          )}
          {unlinked.length ? (
            <section className="cv-tree-unlinked">
              <button type="button" className="cv-tree-unlinked-toggle" onClick={() => setShowUnlinked(value => !value)} aria-expanded={showUnlinked}>
                <span>Profiles awaiting a confirmed branch</span><small>{unlinked.length} profiles</small><b>{showUnlinked ? "−" : "+"}</b>
              </button>
              {showUnlinked ? <div className="cv-tree-generation-members">{unlinked.map(member => (
                <button type="button" key={member.id} className={"cv-tree-person is-unlinked" + (member.id === selectedId ? " is-selected" : "")} onClick={() => setSelectedId(member.id)}>
                  <span className="cv-tree-avatar">{displayName(member).slice(0, 1).toUpperCase()}</span>
                  <span className="cv-tree-person-copy"><strong>{displayName(member)}</strong><small>{member.family_branch || "Connection not confirmed"}</small></span>
                  <span className="cv-tree-person-arrow" aria-hidden="true">↗</span>
                </button>
              ))}</div> : null}
            </section>
          ) : null}
        </div>
      ) : (
        <div className="cv-tree-list">
          {filtered.map(member => (
            <button type="button" key={member.id} className={"cv-tree-list-row" + (member.id === selectedId ? " is-selected" : "")} onClick={() => setSelectedId(member.id)}>
              <span className="cv-tree-avatar">{displayName(member).slice(0, 1).toUpperCase()}</span>
              <span><strong>{displayName(member)}</strong><small>{member.family_branch || member.generation_label || (member.id === currentUserId ? "You" : "Family profile")}</small></span>
              <em>{member.generation === null ? "Unlinked" : generationTitle(member.generation)}</em>
            </button>
          ))}
          {!filtered.length ? <p className="cv-tree-no-results">No family profiles match that search.</p> : null}
        </div>
      )}

      {selected ? (
        <aside className="cv-tree-profile-panel" aria-live="polite">
          <div className="cv-tree-profile-avatar">{displayName(selected).slice(0, 1).toUpperCase()}</div>
          <div className="cv-tree-profile-main">
            <span className="cv-tree-kicker">FAMILY PROFILE</span>
            <h2>{displayName(selected)}</h2>
            <p>{selected.id === currentUserId ? "This is your place in the family tree." : selected.generation === null ? "This profile is visible in the family directory but is not yet connected to your confirmed branch." : generationTitle(selected.generation) + " from your profile."}</p>
            {selected.family_branch ? <span className="cv-tree-branch-tag">{selected.family_branch}</span> : null}
            <small>{selectedConnections.length} confirmed connection{selectedConnections.length === 1 ? "" : "s"}</small>
          </div>
          <div className="cv-tree-profile-actions">
            <Link href={"/family/member/" + selected.id}>View family profile</Link>
            <Link href="/family/archive">Explore family archive</Link>
            <Link href="/family">Manage connections</Link>
            <Link href="/directory">Family directory</Link>
          </div>
        </aside>
      ) : null}

      <div className="cv-tree-footer-note">
        <strong>Family history is built together.</strong>
        <p>Profiles appear only when members choose to be visible in the family directory, except for your own profile. Relationship labels are family records—not legal proof of kinship, guardianship, ownership or inheritance. Ask a family administrator to review corrections or disputed connections.</p>
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { SKILL_GROUPS } from '../data/skills.js';

interface NodeItem {
  id: string;
  label: string;
  groupTitle: string;
  level: number;
  note: string;
  x: number;
  y: number;
  groupIdx: number;
}

const NODE_POSITIONS: [number, number][] = [
  // Group 0: Programming & CS (left constellation arc)
  [18, 28],
  [28, 44],
  [16, 62],
  [30, 76],
  [40, 56],
  // Group 1: AI & Machine Learning (center-top crown)
  [50, 20],
  [60, 34],
  [48, 44],
  [58, 60],
  // Group 2: Data & Process (right arc)
  [76, 26],
  [84, 46],
  [72, 66],
  [82, 78],
];

const MERIDIAN_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [1, 4],
  [4, 3],
  [4, 7],
  [5, 6],
  [6, 7],
  [7, 8],
  [6, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [8, 11],
];

export function SkillsConstellation() {
  const nodes = useMemo<NodeItem[]>(() => {
    const out: NodeItem[] = [];
    let idx = 0;
    SKILL_GROUPS.forEach((group, groupIdx) => {
      group.techniques.forEach((tech) => {
        const [x, y] = NODE_POSITIONS[idx % NODE_POSITIONS.length];
        out.push({
          id: `${group.id}-${idx}`,
          label: tech.name,
          groupTitle: group.title,
          level: tech.level,
          note: tech.note,
          x,
          y,
          groupIdx,
        });
        idx += 1;
      });
    });
    return out;
  }, []);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const activeNode = nodes[activeIdx] || nodes[0];

  const isEdgeLit = (a: number, b: number) => a === activeIdx || b === activeIdx;

  return (
    <div className="constellation-shell">
      <div className="constellation-map" role="region" aria-label="Skill qi-meridian constellation">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="constellation-svg" aria-hidden="true">
          {MERIDIAN_EDGES.map(([a, b]) => {
            if (!nodes[a] || !nodes[b]) return null;
            const lit = isEdgeLit(a, b);
            return (
              <line
                key={`${a}-${b}`}
                x1={nodes[a].x}
                y1={nodes[a].y}
                x2={nodes[b].x}
                y2={nodes[b].y}
                className={`meridian-line ${lit ? 'meridian-line--lit' : ''}`}
              />
            );
          })}
        </svg>

        {nodes.map((node, idx) => {
          const isSelected = idx === activeIdx;
          const shortLabel = node.label.split(/[\s,]+/)[0];
          return (
            <button
              key={node.id}
              type="button"
              className={`qi-node ${isSelected ? 'qi-node--active' : ''}`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isSelected}
              aria-label={`${node.label} (${node.level}%)`}
            >
              <span className="qi-node__dot" />
              <span className="qi-node__label">{shortLabel}</span>
            </button>
          );
        })}
      </div>

      {activeNode ? (
        <div className="hanging-scroll constellation-detail">
          <p className="about-card__label" style={{ marginBottom: '0.25rem' }}>
            {activeNode.groupTitle}
          </p>
          <div className="constellation-detail__row">
            <h3 className="constellation-detail__title">{activeNode.label}</h3>
            <span className="project-tag">{activeNode.note} · {activeNode.level}%</span>
          </div>
          <div
            className="skill-bar"
            role="progressbar"
            aria-label={`${activeNode.label} mastery`}
            aria-valuenow={activeNode.level}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="skill-bar__fill" style={{ width: `${activeNode.level}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

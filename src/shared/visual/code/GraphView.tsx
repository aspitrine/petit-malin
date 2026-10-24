import Svg, { Circle, G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts, tintPalette } from '@/shared/ui/theme';

import type { GraphEdge, GraphNode } from '../visual';

const SIDE = 120;
const PAD = 10;

const place = (node: GraphNode) => ({ x: PAD + node.x, y: PAD + node.y });

/** Houses (lettered) linked by muddy roads, the number of paving stones written on each road. */
export function GraphView({
  nodes,
  edges,
  size,
}: {
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly size: number;
}) {
  const scale = (size * 2.6) / SIDE;
  return (
    <Svg width={SIDE * scale} height={SIDE * scale} viewBox={`0 0 ${SIDE} ${SIDE}`} testID="graph">
      <Rect width={SIDE} height={SIDE} rx={8} fill="#EAF5DC" />
      {edges.map((edge) => {
        const from = nodes[edge.from];
        const to = nodes[edge.to];
        if (!from || !to) return null;
        const a = place(from);
        const b = place(to);
        const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        return (
          <G key={`${edge.from}-${edge.to}`} testID="graph-road">
            <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#A0703F" strokeWidth={4} strokeLinecap="round" />
            <Circle cx={middle.x} cy={middle.y} r={6} fill={colors.surface} stroke="#A0703F" strokeWidth={1} />
            <SvgText
              x={middle.x}
              y={middle.y + 3}
              fontSize={8}
              fontFamily={fonts.display}
              fill={colors.ink}
              textAnchor="middle"
            >
              {edge.weight}
            </SvgText>
          </G>
        );
      })}
      {nodes.map((node) => {
        const { x, y } = place(node);
        return (
          <G key={node.label} testID="graph-house">
            <Polygon points={`${x - 8},${y - 1} ${x},${y - 9} ${x + 8},${y - 1}`} fill={tintPalette.red.fill} />
            <Rect x={x - 6} y={y - 1} width={12} height={9} fill={colors.surface} stroke={colors.ink} strokeWidth={1} />
            <SvgText x={x} y={y + 6.5} fontSize={7} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">
              {node.label}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

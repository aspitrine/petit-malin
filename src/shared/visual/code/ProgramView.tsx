import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, type IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, tintPalette } from '@/shared/ui/theme';

import { PictureView } from '../PictureView';
import type { Heading, ProgramLine, ProgramToken } from '../visual';

const ARROW_ICONS: Record<Heading, ComponentType<IconProps>> = {
  up: ArrowUp,
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
};

const ARROW_NAMES: Record<Heading, string> = { up: 'haut', down: 'bas', left: 'gauche', right: 'droite' };

/** What a screen reader says for a block. */
export function tokenLabel(token: ProgramToken): string {
  switch (token.kind) {
    case 'keyword':
    case 'word':
      return token.text;
    case 'arrow':
      return ARROW_NAMES[token.heading];
    case 'tint':
      return token.tint;
    case 'picture':
      return token.picture;
  }
}

function Token({ token, block }: { readonly token: ProgramToken; readonly block: number }) {
  const font = block * 0.5;
  switch (token.kind) {
    case 'keyword':
      return (
        <View style={[styles.keyword, { height: block, paddingHorizontal: block * 0.25 }]}>
          <Text style={[styles.keywordText, { fontSize: font }]}>{token.text}</Text>
        </View>
      );
    case 'word':
      return <Text style={[styles.word, { fontSize: font * 1.05 }]}>{token.text}</Text>;
    case 'arrow': {
      const Icon = ARROW_ICONS[token.heading];
      return (
        <View testID={`token-arrow-${token.heading}`} style={[styles.arrow, { width: block, height: block }]}>
          <Icon size={block * 0.65} weight="bold" color={colors.surface} />
        </View>
      );
    }
    case 'tint':
      return (
        <View
          testID={`token-tint-${token.tint}`}
          style={[
            styles.tint,
            { width: block, height: block, backgroundColor: tintPalette[token.tint].fill },
            { borderColor: tintPalette[token.tint].shade },
          ]}
        />
      );
    case 'picture':
      return <PictureView picture={token.picture} size={block * 1.2} />;
  }
}

/** A program as instruction blocks, one line per instruction, the body of a loop indented. */
export function ProgramView({
  lines,
  size,
  activeLine,
}: {
  readonly lines: readonly ProgramLine[];
  readonly size: number;
  readonly activeLine?: number;
}) {
  const block = Math.max(18, size * 0.3);
  return (
    <View
      testID="program"
      aria-label={lines.map((line) => line.tokens.map(tokenLabel).join(' ')).join(', ')}
      style={[styles.program, { padding: block * 0.25, gap: block * 0.15 }]}
    >
      {lines.map((line, index) => (
        <View
          key={index}
          testID={activeLine === index ? 'program-active-line' : undefined}
          style={[
            styles.line,
            activeLine === index && styles.activeLine,
            { marginLeft: line.indent * block * 0.8, gap: block * 0.15 },
          ]}
        >
          {line.tokens.map((token, position) => (
            <Token key={position} token={token} block={block} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  program: {
    alignSelf: 'center',
    alignItems: 'flex-start',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
  },
  activeLine: {
    backgroundColor: colors.warningSoft,
    outlineWidth: 2,
    outlineColor: colors.warning,
    borderRadius: radius.sm,
  },
  line: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  keyword: { borderRadius: radius.sm, backgroundColor: colors.ink, justifyContent: 'center' },
  keywordText: { fontFamily: fonts.display, color: colors.surface },
  word: { fontFamily: fonts.reading, color: colors.ink },
  arrow: { borderRadius: radius.sm, backgroundColor: '#FF8A5B', alignItems: 'center', justifyContent: 'center' },
  tint: { borderRadius: radius.sm, borderWidth: 2 },
});

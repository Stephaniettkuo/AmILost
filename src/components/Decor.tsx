// Faint painted art behind a screen's content (every Screen, unless decor={false}).
// It stays put while the content scrolls over it, and taps go straight through it.
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Picture from './Picture';
import { art, confetti } from '../art';
import { colors } from '../theme';

// Soft irregular washes of peach, like spilled watercolor (no straight edges).
const BLOBS = [
  { style: { top: '6%', right: -60, width: 220, height: 180 }, d: 'M40 30 C80 -5 170 5 195 50 C220 95 190 160 130 170 C70 180 15 150 8 105 C2 70 10 50 40 30 Z' },
  { style: { top: '44%', left: -70, width: 200, height: 220 }, d: 'M60 20 C110 0 175 30 185 85 C195 140 160 205 100 210 C45 215 5 170 10 115 C14 65 25 35 60 20 Z' },
  { style: { bottom: -40, right: -50, width: 300, height: 260 }, d: 'M70 40 C130 0 240 20 280 80 C315 135 290 220 210 245 C135 268 50 240 20 180 C-5 125 25 70 70 40 Z' },
] as const;

// Painted flecks in the margins and the gaps between cards. Fixed spots, so nothing jumps.
const FLECKS = [
  { i: 0, top: '12%', left: '1%', size: 26, turn: '-20deg' },
  { i: 3, top: '30%', right: '0%', size: 30, turn: '35deg' },
  { i: 5, top: '47%', left: '0%', size: 22, turn: '10deg' },
  { i: 1, top: '63%', right: '1%', size: 24, turn: '-40deg' },
  { i: 6, top: '80%', left: '2%', size: 28, turn: '25deg' },
  { i: 2, top: '92%', right: '30%', size: 20, turn: '-10deg' },
] as const;

export default function Decor() {
  return (
    <View pointerEvents="none" style={styles.fill}>
      {BLOBS.map((b, n) => (
        <Svg key={n} viewBox={`0 0 ${b.style.width} ${b.style.height}`} style={[styles.blob, b.style]}>
          <Path d={b.d} fill={colors.wash} />
        </Svg>
      ))}
      <Picture source={art.seal} style={styles.seal} />
      <Picture source={art.cheer} style={styles.cheer} />
      {FLECKS.map((f, n) => (
        <Picture
          key={n} source={confetti[f.i]}
          style={[styles.fleck, { top: f.top, width: f.size, height: f.size, transform: [{ rotate: f.turn }] },
            'left' in f ? { left: f.left } : { right: f.right }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#FFF7F0' },
  blob: { position: 'absolute', opacity: 0.6 },
  seal: { position: 'absolute', left: -40, top: '38%', width: 150, height: 150, opacity: 0.12 },
  cheer: { position: 'absolute', right: -30, bottom: 10, width: 230, height: 216, opacity: 0.3 },
  fleck: { position: 'absolute', opacity: 0.55 },
});

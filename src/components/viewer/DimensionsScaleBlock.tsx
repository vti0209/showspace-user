import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';
import { Vehicle } from '../../types/models';
import { formatMmToMeters } from '../../utils/format';

interface DimensionsScaleBlockProps {
  vehicle: Vehicle;
}

export const DimensionsScaleBlock: React.FC<DimensionsScaleBlockProps> = ({
  vehicle,
}) => {
  const [expanded, setExpanded] = useState(true);
  const { dimensions } = vehicle;

  // Compute proportional height relative to a 1.70 m (1700 mm) adult reference
  const personHeightPx = 76;
  const pxPerMm = personHeightPx / 1700;
  const vehHeightPx = Math.max(36, Math.round(dimensions.heightMm * pxPerMm));
  const vehLengthPx = Math.min(185, Math.max(76, Math.round(dimensions.lengthMm * pxPerMm)));
  const baselineY = 104;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel="Kích thước thực tế"
        accessibilityState={{ expanded }}
        style={styles.headerRow}
      >
        <View style={styles.headerLeft}>
          <View style={styles.iconPill}>
            <Ionicons name="resize-outline" size={18} color={COLORS.tealDeep} />
          </View>
          <View>
            <Text style={TYPOGRAPHY.cardTitle}>Kích thước thực tế</Text>
            <Text style={TYPOGRAPHY.caption}>
              {formatMmToMeters(dimensions.lengthMm)} ×{' '}
              {formatMmToMeters(dimensions.widthMm)} ×{' '}
              {formatMmToMeters(dimensions.heightMm)}
            </Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={COLORS.textSecondary}
        />
      </Pressable>

      {expanded && (
        <View style={styles.body}>
          {/* Scale diagram: 1.7 m person vs vehicle */}
          <View style={styles.scaleStage}>
            <Svg width="100%" height={124} viewBox="0 0 320 124">
              {/* Ground baseline */}
              <Line
                x1="16"
                y1={baselineY}
                x2="304"
                y2={baselineY}
                stroke={COLORS.teal}
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />

              {/* 1.70 m Human Silhouette */}
              <Circle cx="52" cy={baselineY - personHeightPx + 9} r="7" fill={COLORS.navySlate} />
              <Rect
                x="44"
                y={baselineY - personHeightPx + 18}
                width="16"
                height={personHeightPx * 0.4}
                rx="6"
                fill={COLORS.navySlate}
              />
              <Line
                x1="48"
                y1={baselineY - personHeightPx * 0.42}
                x2="46"
                y2={baselineY}
                stroke={COLORS.navySlate}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <Line
                x1="56"
                y1={baselineY - personHeightPx * 0.42}
                x2="58"
                y2={baselineY}
                stroke={COLORS.navySlate}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <SvgText
                x="52"
                y="119"
                fill={COLORS.textSecondary}
                fontSize={TYPOGRAPHY.microTag.fontSize}
                fontWeight="700"
                textAnchor="middle"
              >
                1.70 m
              </SvgText>

              {/* Proportional Vehicle Footprint Box */}
              <Rect
                x="104"
                y={baselineY - vehHeightPx}
                width={vehLengthPx}
                height={vehHeightPx}
                rx="10"
                fill={COLORS[vehicle.finishToken] ?? COLORS.carSilver}
                fillOpacity="0.22"
                stroke={COLORS.teal}
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <Path
                d={`M 110 ${baselineY - 6} L ${104 + vehLengthPx - 6} ${baselineY - 6}`}
                stroke={COLORS.accent}
                strokeWidth="2"
              />
              <SvgText
                x={104 + vehLengthPx / 2}
                y={baselineY - vehHeightPx / 2 + 4}
                fill={COLORS.textPrimary}
                fontSize={TYPOGRAPHY.caption.fontSize}
                fontWeight="700"
                textAnchor="middle"
              >
                {`${formatMmToMeters(dimensions.lengthMm)} D × ${formatMmToMeters(dimensions.heightMm)} C`}
              </SvgText>
              <SvgText
                x={104 + vehLengthPx / 2}
                y="119"
                fill={COLORS.tealDeep}
                fontSize={TYPOGRAPHY.microTag.fontSize}
                fontWeight="700"
                textAnchor="middle"
              >
                {vehicle.name}
              </SvgText>
            </Svg>
          </View>

          {/* Numeric dimension tiles */}
          <View style={styles.grid}>
            <View style={styles.dimTile}>
              <Text style={TYPOGRAPHY.caption}>Chiều dài</Text>
              <Text style={TYPOGRAPHY.metric}>{dimensions.lengthMm} mm</Text>
            </View>
            <View style={styles.dimTile}>
              <Text style={TYPOGRAPHY.caption}>Chiều rộng</Text>
              <Text style={TYPOGRAPHY.metric}>{dimensions.widthMm} mm</Text>
            </View>
            <View style={styles.dimTile}>
              <Text style={TYPOGRAPHY.caption}>Chiều cao</Text>
              <Text style={TYPOGRAPHY.metric}>{dimensions.heightMm} mm</Text>
            </View>
            <View style={styles.dimTile}>
              <Text style={TYPOGRAPHY.caption}>Chiều dài cơ sở</Text>
              <Text style={TYPOGRAPHY.metric}>{dimensions.wheelbaseMm} mm</Text>
            </View>
          </View>

          <Text style={[TYPOGRAPHY.caption, styles.cabinNote]}>
            {dimensions.seatOrCabinNote} · Khoảng sáng gầm {dimensions.groundClearanceMm} mm
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.card,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.border,
    padding: SPACING.cardPadding,
  },
  headerRow: {
    minHeight: SIZES.iconButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  iconPill: {
    width: SIZES.chip,
    height: SIZES.chip,
    borderRadius: RADIUS.buttonSmall,
    backgroundColor: COLORS.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: SPACING.sm + 4,
    gap: SPACING.sm + 4,
  },
  scaleStage: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.button,
    paddingVertical: SPACING.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  dimTile: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.buttonSmall,
    padding: SPACING.sm + 2,
    borderWidth: SIZES.hairline,
    borderColor: COLORS.borderAlt,
  },
  cabinNote: {
    color: COLORS.textSecondary,
  },
});

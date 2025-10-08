"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : "");

const beautyArchetypes = [
  "classic",
  "natural",
  "glamorous",
  "editorial",
  "athletic",
  "romantic",
  "dramatic",
  "gamine",
] as const;
const seasonalPalettes = ["spring_light", "summer_cool", "autumn_warm", "winter_cool"] as const;
const skinTones = ["fair", "light", "medium", "tan", "deep"] as const;
const undertones = ["warm", "cool", "neutral", "olive"] as const;

const bustEnums = [
  "minimal",
  "small",
  "small_medium",
  "medium",
  "medium_full",
  "full",
  "very_full",
  "voluptuous",
] as const;
const hipsEnums = ["straight", "subtle", "average", "round", "curvy"] as const;
const glutesEnums = ["flat", "small", "athletic", "round", "full"] as const;
const waistEnums = ["none", "light", "medium", "strong"] as const;

const energyEnums = ["calm", "balanced", "lively"] as const;
const amplitudeEnums = ["subtle", "natural", "expressive"] as const;

const localeEnums = ["yacht_flybridge", "yacht_bow", "yacht_aft_deck", "yacht_sundeck"] as const;
const timeOfDayEnums = ["golden_hour", "blue_hour", "day"] as const;
const weatherEnums = ["clear", "breeze_light", "hazy"] as const;

const bikiniTypes = ["triangle", "halter", "bandeau", "one_shoulder"] as const;
const bikiniCoverage = ["modest", "medium", "sporty"] as const;
const footwearEnums = ["barefoot", "boat_shoes", "stiletto_heels"] as const;

const buildEnums = ["slim", "slender", "athletic", "curvy"] as const;

type PresetKey = "Elegant White (Flybridge)" | "Sporty Black (Bow)" | "Gold Glam (Aft Deck, Blue Hour)";

type Preset = {
  beauty: {
    archetype: (typeof beautyArchetypes)[number];
    seasonal_palette: (typeof seasonalPalettes)[number];
    skin_tone: (typeof skinTones)[number];
    undertone: (typeof undertones)[number];
  };
  hair: { color: string; style: string; length: string };
  makeup: string;
  outfit: {
    bikini_type: (typeof bikiniTypes)[number];
    coverage: (typeof bikiniCoverage)[number];
    color: string;
    accessories: string[];
    footwear: (typeof footwearEnums)[number];
  };
  background: {
    locale: (typeof localeEnums)[number];
    time_of_day: (typeof timeOfDayEnums)[number];
    weather: (typeof weatherEnums)[number];
  };
  lens: number;
  duration: number;
};

function mapArmSwingForEnergy(energy: string) {
  if (energy === "calm") return [0.1, 0.3];
  if (energy === "lively") return [0.4, 0.65];
  return [0.25, 0.45];
}

const PRESETS: Record<PresetKey, Preset> = {
  "Elegant White (Flybridge)": {
    beauty: {
      archetype: "classic",
      seasonal_palette: "summer_cool",
      skin_tone: "light",
      undertone: "neutral",
    },
    hair: { color: "dark_brown", style: "loose_waves", length: "long" },
    makeup: "natural_glow",
    outfit: {
      bikini_type: "triangle",
      coverage: "modest",
      color: "white",
      accessories: ["thin_gold_choker", "drop_earrings"],
      footwear: "barefoot",
    },
    background: {
      locale: "yacht_flybridge",
      time_of_day: "golden_hour",
      weather: "clear",
    },
    lens: 50,
    duration: 10,
  },
  "Sporty Black (Bow)": {
    beauty: {
      archetype: "athletic",
      seasonal_palette: "winter_cool",
      skin_tone: "medium",
      undertone: "cool",
    },
    hair: { color: "black", style: "sleek_ponytail", length: "long" },
    makeup: "natural",
    outfit: {
      bikini_type: "halter",
      coverage: "sporty",
      color: "black",
      accessories: ["small_hoops"],
      footwear: "barefoot",
    },
    background: {
      locale: "yacht_bow",
      time_of_day: "day",
      weather: "breeze_light",
    },
    lens: 45,
    duration: 9,
  },
  "Gold Glam (Aft Deck, Blue Hour)": {
    beauty: {
      archetype: "glamorous",
      seasonal_palette: "autumn_warm",
      skin_tone: "tan",
      undertone: "olive",
    },
    hair: { color: "dark_brown", style: "voluminous_waves", length: "long" },
    makeup: "soft_glam",
    outfit: {
      bikini_type: "bandeau",
      coverage: "medium",
      color: "metallic_gold",
      accessories: ["thin_gold_earrings"],
      footwear: "stiletto_heels",
    },
    background: {
      locale: "yacht_aft_deck",
      time_of_day: "blue_hour",
      weather: "clear",
    },
    lens: 55,
    duration: 10,
  },
};

type TestResult = { name: string; pass: boolean; message?: string };

const rangeSummary = <T extends number>(value: T, [lo, hi]: [number, number]) =>
  `${fmt(value, 2)} (min ${fmt(lo, 2)}, max ${fmt(hi, 2)})`;

export default function YachtBikiniJSONBuilder() {
  const [dark, setDark] = useState(false);
  const [preset, setPreset] = useState<PresetKey>("Elegant White (Flybridge)");

  const [beauty, setBeauty] = useState({
    archetype: "classic" as (typeof beautyArchetypes)[number],
    seasonal_palette: "summer_cool" as (typeof seasonalPalettes)[number],
    skin_tone: "light" as (typeof skinTones)[number],
    undertone: "neutral" as (typeof undertones)[number],
    features: {
      freckles: "none",
      lip_fullness: "balanced",
      eye_shape: "almond",
      brow_thickness: "medium",
    },
  });

  const [model, setModel] = useState({
    name: "default_model",
    age: "adult",
    gender: "female",
    height_cm: 175,
    build: "athletic" as (typeof buildEnums)[number],
    demeanor: ["confident", "warm", "smiling"],
  });

  const [hair, setHair] = useState({ color: "dark_brown", style: "loose_waves", length: "long" });
  const [makeup, setMakeup] = useState("natural_glow");

  const [bust, setBust] = useState({
    proportion: "medium_full" as (typeof bustEnums)[number],
    scale: 1.05,
  });
  const [hips, setHips] = useState({ shape: "average" as (typeof hipsEnums)[number], scale: 1.04 });
  const [glutes, setGlutes] = useState({ shape: "athletic" as (typeof glutesEnums)[number], scale: 1.02 });
  const [waist, setWaist] = useState({
    cinch: "medium" as (typeof waistEnums)[number],
    waist_to_hip_ratio: 0.72,
    waist_to_bust_ratio: 0.78,
  });
  const [legs, setLegs] = useState({ leg_length_ratio: 0.5 });

  const [gait, setGait] = useState({
    energy: "balanced" as (typeof energyEnums)[number],
    step_length_m: 0.66,
    cadence_spm: 106,
    speed_mps: 1.16,
  });
  const [motion, setMotion] = useState({
    amplitude: "natural" as (typeof amplitudeEnums)[number],
    arm_swing_norm: 0.32,
    head_turn_deg: 12,
  });

  const [outfit, setOutfit] = useState({
    bikini_type: "triangle" as (typeof bikiniTypes)[number],
    coverage: "modest" as (typeof bikiniCoverage)[number],
    color: "white",
    accessories: ["drop_earrings", "thin_gold_choker"],
    footwear: "barefoot" as (typeof footwearEnums)[number],
  });

  const [background, setBackground] = useState({
    locale: "yacht_flybridge" as (typeof localeEnums)[number],
    time_of_day: "golden_hour" as (typeof timeOfDayEnums)[number],
    weather: "clear" as (typeof weatherEnums)[number],
  });

  const [duration, setDuration] = useState(10);
  const [lens, setLens] = useState(50);
  const [spinCount, setSpinCount] = useState(0);
  const [notes, setNotes] = useState(
    "Single continuous take on yacht. Model in bikini walks toward camera smiling."
  );

  const applyPreset = useCallback(
    (key: PresetKey) => {
      const p = PRESETS[key];
      if (!p) return;
      setBeauty((prev) => ({ ...prev, ...p.beauty }));
      setHair(p.hair);
      setMakeup(p.makeup);
      setOutfit((prev) => ({
        ...prev,
        ...p.outfit,
        accessories: p.outfit.accessories
          .map((value) => value.trim())
          .filter(Boolean)
          .sort(),
      }));
      setBackground(p.background);
      setLens(p.lens);
      setDuration(p.duration);
      setSpinCount(0);
    },
    []
  );

  useEffect(() => {
    applyPreset(preset);
  }, [preset, applyPreset]);

  useEffect(() => {
    if (motion.amplitude !== "natural") return;
    const [lo, hi] = mapArmSwingForEnergy(gait.energy);
    setMotion((prev) => ({ ...prev, arm_swing_norm: clamp((lo + hi) / 2, 0, 1) }));
  }, [gait.energy, motion.amplitude]);

  useEffect(() => {
    if (outfit.footwear !== "stiletto_heels") return;
    setGait((prev) => ({
      ...prev,
      speed_mps: clamp(prev.speed_mps, 0.85, 1.25),
      cadence_spm: clamp(prev.cadence_spm, 95, 115),
    }));
  }, [outfit.footwear]);

  const sequence = useMemo(() => {
    const walkEnd = spinCount > 0 ? 0.55 : 0.8;
    const spinDuration = 0.6;
    const spins = Array.from({ length: spinCount }, (_, index) => {
      const start = Number((walkEnd + (index * spinDuration) / duration).toFixed(4));
      const end = Number((walkEnd + ((index + 1) * spinDuration) / duration).toFixed(4));
      return {
        start,
        end,
        turn_deg: 360,
        direction: "left" as const,
      };
    });
    const lastSpinEnd = spins.length ? spins[spins.length - 1].end : walkEnd;
    const poseStart = Math.min(0.92, Number((lastSpinEnd + 0.1).toFixed(4)));
    return {
      spin_count: spinCount,
      spins,
      marks_frac: {
        walk_end: walkEnd,
        spin_end: lastSpinEnd,
        pose_start: poseStart,
        end: 1,
      },
      notes:
        spinCount > 0
          ? `Walk → ${spinCount === 1 ? "1 spin (360° left)" : "2 spins (360° left)"} → close smile pose`
          : "Walk → close smile pose",
    };
  }, [spinCount, duration]);

  const jsonObj = useMemo(() => {
    const makeupToStyle = (value: string) => value;
    const totalDuration = duration;

    return {
      version: "1.0",
      prompt_kind: "yacht_bikini_walk_one_shot_beauty",
      meta: {
        title: "Yacht Bikini — Walk Toward Camera (One-Shot)",
        duration_s: totalDuration,
        aspect: "9:16",
        resolution: { width: 1080, height: 1920 },
        fps: 24,
        notes,
        safety: { adult_only: true, no_nudity: true },
      },
      continuity: {
        single_take: true,
        cuts: "none",
        identity_lock: 0.9,
        temporal_consistency: "high",
        no_state_reset_between_marks: true,
      },
      variables: {
        model,
        beauty_profile: beauty,
        hair,
        makeup: { style: makeupToStyle(makeup) },
        outfit: {
          primary: `${outfit.color}_${outfit.bikini_type}_bikini`,
          color: outfit.color,
          bikini_type: outfit.bikini_type,
          coverage: outfit.coverage,
          footwear: outfit.footwear,
          accessories: outfit.accessories,
        },
        background: {
          locale: background.locale,
          time_of_day: background.time_of_day,
          weather: background.weather,
          surface_details: ["teak_deck", "sea_horizon", "soft_bokeh_sparkle"],
        },
        camera_rig: "gimbal",
        audio: null,
      },
      body: { bust, hips, glutes, waist, legs },
      gait,
      motion,
      sequence,
      paths: {
        actor: {
          units: "meters",
          curve: "cubic",
          foot_ik: "heels",
          ground: "teak_deck",
          points: (() => {
            const arr: any[] = [];
            const total = totalDuration;
            const walkEnd = sequence.marks_frac.walk_end * total;
            const spinCountLocal = sequence.spin_count;
            const zStart = 4.6;
            const zWalkEnd = 1.6;
            const zPose = 1.3;
            arr.push({
              t: 0,
              pos: [0, 0, zStart],
              dir: [0, 0, -1],
              speed_mps: gait.speed_mps,
              action: "walk_smooth_runway_stride; smile_warm; arms_relaxed",
            });
            arr.push({
              t: walkEnd,
              pos: [0, 0, zWalkEnd],
              dir: [0, 0, -1],
              speed_mps: 0.9,
              action:
                spinCountLocal > 0 ? "prepare_micro_spin" : "prepare_pose; micro_hair_tuck",
            });
            const spinDuration = 0.6;
            for (let i = 0; i < spinCountLocal; i += 1) {
              const tEnd = walkEnd + spinDuration * (i + 1);
              arr.push({
                t: tEnd,
                pos: [0, 0, zWalkEnd],
                dir: [0, 0, -1],
                speed_mps: 0,
                action: `gentle_${sequence.spins[i].turn_deg}_twirl_left; hair_follow; maintain_eye_contact`,
                turn_deg: sequence.spins[i].turn_deg,
                turn_dir: "left",
              });
            }
            const poseStartT = sequence.marks_frac.pose_start * total;
            arr.push({
              t: poseStartT,
              pos: [0, 0, zPose],
              dir: [0, 0, -1],
              speed_mps: 0.25,
              action: "step_half_forward; square_to_camera; settle",
            });
            arr.push({
              t: total,
              pos: [0, 0, zPose],
              dir: [0, 0, -1],
              speed_mps: 0,
              action: "photo_pose_hold; soft_smile; chin_down_5deg; shoulders_relaxed",
            });
            return arr;
          })(),
        },
        camera: {
          curve: "cubic",
          easing: "ease_in_out",
          dampen: 0.8,
          max_linear_accel: 1.2,
          max_angular_vel_deg_s: 45,
          points: (() => {
            const total = totalDuration;
            const walkEnd = sequence.marks_frac.walk_end * total;
            const poseStartT = sequence.marks_frac.pose_start * total;
            const pts: any[] = [
              {
                t: 0,
                pos: [0, 1.65, outfit.footwear === "stiletto_heels" ? 6.2 : 5.2],
                look_at: "actor_head",
                lens_mm: lens,
                mode: "backward_dolly",
              },
              {
                t: walkEnd,
                pos: [0.15, 1.65, 2.2],
                look_at: "actor_torso",
                lens_mm: lens,
                mode: "settle_for_pose",
              },
            ];
            const spinDuration = 0.6;
            for (let i = 0; i < sequence.spin_count; i += 1) {
              const t = walkEnd + spinDuration * i + 0.4;
              pts.push({
                t,
                pos: [-0.6, 1.68, 2.0],
                look_at: "actor_head",
                lens_mm: lens + 5,
                mode: "short_orbit_left",
                orbit_deg: 70,
              });
            }
            pts.push(
              {
                t: poseStartT,
                pos: [0.1, 1.62, 1.5],
                look_at: "actor_chest",
                lens_mm: lens + 10,
                mode: "gentle_dolly_in",
              },
              {
                t: total,
                pos: [0, 1.6, 1.3],
                look_at: "actor_eyes",
                lens_mm: Math.min(85, lens + 25),
                mode: "close_hero_lockoff",
              }
            );
            return pts;
          })(),
        },
      },
      style: {
        look: [
          "filmic_realism",
          background.time_of_day === "golden_hour" ? "golden_hour_glow" : "soft_ambient",
          "subtle_lens_bloom",
        ],
        physics: ["natural_cloth_sim", "hair_dynamics", "proper_heel_contact"],
        color_grade: background.time_of_day === "blue_hour" ? "cool_cinematic" : "warm_cinematic",
        prohibited: ["text", "brands", "lens_dirt"],
      },
      technical: {
        exposure: "locked",
        white_balance: background.time_of_day === "blue_hour" ? "tungsten_bias_cool" : "daylight_warm",
        focus: "face_first_continuous",
        stabilization: "gimbal",
        motion_blur: "on",
        render_hints: { avoid_over_sharpening: true, avoid_noise: true },
      },
      validation: {
        enums: {
          bust_proportion: [...bustEnums],
          hips_shape: [...hipsEnums],
          glutes_shape: [...glutesEnums],
          waist_cinch: [...waistEnums],
          gait_energy: [...energyEnums],
          motion_amplitude: [...amplitudeEnums],
        },
        ranges: {
          "bust.scale": [0.85, 1.25],
          "hips.scale": [0.9, 1.3],
          "glutes.scale": [0.8, 1.3],
          waist_to_hip_ratio: [0.6, 0.9],
          waist_to_bust_ratio: [0.6, 1.0],
          leg_length_ratio: [0.46, 0.55],
          "gait.step_length_m": [0.55, 0.85],
          "gait.cadence_spm": [95, 125],
          "gait.speed_mps": [0.85, 1.35],
          "motion.arm_swing_norm": [0, 1],
          "motion.head_turn_deg": [0, 45],
        },
        cross_rules: [
          {
            name: "HeelsSpeedLimit",
            when: "outfit.footwear in ['stiletto_heels']",
            clamp: { "gait.speed_mps": [0.85, 1.25], "gait.cadence_spm": [95, 115] },
          },
        ],
      },
    };
  }, [
    background,
    beauty,
    bust,
    gait,
    glutes,
    hair,
    hips,
    lens,
    legs,
    makeup,
    model,
    motion,
    notes,
    outfit,
    sequence,
    waist,
    duration,
  ]);

  const warnings = useMemo(() => {
    const messages: string[] = [];
    const ranges = {
      bust: [0.85, 1.25] as [number, number],
      hips: [0.9, 1.3] as [number, number],
      glutes: [0.8, 1.3] as [number, number],
      whr: [0.6, 0.9] as [number, number],
      wbr: [0.6, 1.0] as [number, number],
      legs: [0.46, 0.55] as [number, number],
      step: [0.55, 0.85] as [number, number],
      cadence: [95, 125] as [number, number],
      speed: [0.85, 1.35] as [number, number],
      arm: [0, 1] as [number, number],
      head: [0, 45] as [number, number],
    };
    if (bust.scale < ranges.bust[0] || bust.scale > ranges.bust[1]) {
      messages.push(`Bust scale ${rangeSummary(bust.scale, ranges.bust)} is out of range.`);
    }
    if (hips.scale < ranges.hips[0] || hips.scale > ranges.hips[1]) {
      messages.push(`Hips scale ${rangeSummary(hips.scale, ranges.hips)} is out of range.`);
    }
    if (glutes.scale < ranges.glutes[0] || glutes.scale > ranges.glutes[1]) {
      messages.push(`Glutes scale ${rangeSummary(glutes.scale, ranges.glutes)} is out of range.`);
    }
    if (
      waist.waist_to_hip_ratio < ranges.whr[0] ||
      waist.waist_to_hip_ratio > ranges.whr[1]
    ) {
      messages.push(`WHR ${rangeSummary(waist.waist_to_hip_ratio, ranges.whr)} is out of range.`);
    }
    if (
      waist.waist_to_bust_ratio < ranges.wbr[0] ||
      waist.waist_to_bust_ratio > ranges.wbr[1]
    ) {
      messages.push(`WBR ${rangeSummary(waist.waist_to_bust_ratio, ranges.wbr)} is out of range.`);
    }
    if (legs.leg_length_ratio < ranges.legs[0] || legs.leg_length_ratio > ranges.legs[1]) {
      messages.push(`Leg ratio ${rangeSummary(legs.leg_length_ratio, ranges.legs)} is out of range.`);
    }
    if (gait.step_length_m < ranges.step[0] || gait.step_length_m > ranges.step[1]) {
      messages.push(`Step length ${rangeSummary(gait.step_length_m, ranges.step)} is out of range.`);
    }
    if (gait.cadence_spm < ranges.cadence[0] || gait.cadence_spm > ranges.cadence[1]) {
      messages.push(`Cadence ${rangeSummary(gait.cadence_spm, ranges.cadence)} is out of range.`);
    }
    if (gait.speed_mps < ranges.speed[0] || gait.speed_mps > ranges.speed[1]) {
      messages.push(`Speed ${rangeSummary(gait.speed_mps, ranges.speed)} is out of range.`);
    }
    if (motion.arm_swing_norm < ranges.arm[0] || motion.arm_swing_norm > ranges.arm[1]) {
      messages.push(`Arm swing ${rangeSummary(motion.arm_swing_norm, ranges.arm)} is out of range.`);
    }
    if (motion.head_turn_deg < ranges.head[0] || motion.head_turn_deg > ranges.head[1]) {
      messages.push(`Head turn ${rangeSummary(motion.head_turn_deg, ranges.head)} is out of range.`);
    }
    if (!bikiniCoverage.includes(outfit.coverage)) {
      messages.push("Coverage must be modest, medium, or sporty.");
    }
    return messages;
  }, [bust, gait, glutes, hips, motion, outfit.coverage, waist, legs]);

  const inRange = useCallback((value: number, min: number, max: number) => value >= min && value <= max, []);
  const hasKeys = useCallback((obj: any, keys: string[]) => keys.every((key) => key in (obj ?? {})), []);

  const runTests = useCallback(
    (obj: any): TestResult[] => {
      const tests: TestResult[] = [];
      const requiredTopLevel = [
        "version",
        "prompt_kind",
        "meta",
        "continuity",
        "variables",
        "body",
        "gait",
        "motion",
        "sequence",
        "paths",
        "style",
        "technical",
      ];
      tests.push({ name: "Top-level keys present", pass: hasKeys(obj, requiredTopLevel) });

      const marks = obj?.sequence?.marks_frac ?? {};
      const marksOrdered =
        inRange(marks.walk_end, 0, 1) &&
        inRange(marks.spin_end, 0, 1) &&
        inRange(marks.pose_start, 0, 1) &&
        marks.end === 1 &&
        marks.walk_end <= marks.spin_end &&
        marks.spin_end <= marks.pose_start &&
        marks.pose_start <= 1;
      tests.push({
        name: "Sequence marks ordered",
        pass: Boolean(marksOrdered),
        message: marksOrdered ? undefined : "Ensure walk ≤ spin ≤ pose ≤ 1.0",
      });

      const actorPoints = obj?.paths?.actor?.points ?? [];
      const actorTimesMonotonic = actorPoints.every(
        (point: any, index: number) => index === 0 || point.t >= actorPoints[index - 1].t
      );
      tests.push({ name: "Actor points monotonic t", pass: actorTimesMonotonic });

      const cameraPoints = obj?.paths?.camera?.points ?? [];
      const cameraTimesMonotonic = cameraPoints.every(
        (point: any, index: number) => index === 0 || point.t >= cameraPoints[index - 1].t
      );
      tests.push({ name: "Camera points monotonic t", pass: cameraTimesMonotonic });

      const footwear = obj?.variables?.outfit?.footwear;
      const heelsSpeedOk =
        footwear !== "stiletto_heels" ||
        (inRange(obj?.gait?.speed_mps, 0.85, 1.25) && inRange(obj?.gait?.cadence_spm, 95, 115));
      tests.push({ name: "Heels speed limit respected", pass: Boolean(heelsSpeedOk) });

      const body = obj?.body ?? {};
      const bodyRangesOk =
        inRange(body?.bust?.scale, 0.85, 1.25) &&
        inRange(body?.hips?.scale, 0.9, 1.3) &&
        inRange(body?.glutes?.scale, 0.8, 1.3) &&
        inRange(body?.waist?.waist_to_hip_ratio, 0.6, 0.9) &&
        inRange(body?.waist?.waist_to_bust_ratio, 0.6, 1) &&
        inRange(body?.legs?.leg_length_ratio, 0.46, 0.55);
      tests.push({ name: "Body params within ranges", pass: Boolean(bodyRangesOk) });

      const continuity = obj?.continuity ?? {};
      tests.push({
        name: "Single take & no cuts",
        pass: continuity.single_take === true && continuity.cuts === "none",
      });

      tests.push({
        name: "Duration between 6–15s",
        pass: inRange(obj?.meta?.duration_s, 6, 15),
      });

      const beautyKeys = ["archetype", "seasonal_palette", "skin_tone", "undertone"];
      tests.push({
        name: "Beauty profile present",
        pass: hasKeys(obj?.variables?.beauty_profile, beautyKeys),
      });

      const spinCountLocal = obj?.sequence?.spin_count ?? 0;
      const defaultSpinAligned =
        spinCountLocal === 0
          ? obj?.sequence?.marks_frac?.spin_end === obj?.sequence?.marks_frac?.walk_end
          : true;
      tests.push({ name: "Default no-spin path", pass: Boolean(defaultSpinAligned) });

      const spins = obj?.sequence?.spins ?? [];
      const spinCountMatches = spins.length === spinCountLocal;
      const spinsMonotonic = spins.every(
        (spin: any, index: number) => index === 0 || spin.start >= spins[index - 1].start
      );
      const spinEndMatches =
        spinCountLocal === 0
          ? true
          : Math.abs((obj?.sequence?.marks_frac?.spin_end ?? 0) - spins[spins.length - 1].end) < 1e-6;
      tests.push({ name: "Spins count & order", pass: spinCountMatches && spinsMonotonic && spinEndMatches });

      const spinsAreLeftTurns =
        spinCountLocal === 0
          ? true
          : spins.every((spin: any) => spin.turn_deg === 360 && spin.direction === "left");
      tests.push({ name: "Spin params: 360° left", pass: Boolean(spinsAreLeftTurns) });

      const cameraEndsOnEyes =
        cameraPoints.length > 0 && cameraPoints[cameraPoints.length - 1]?.look_at === "actor_eyes";
      tests.push({ name: "Camera ends on eyes", pass: cameraEndsOnEyes });

      const lastActorT = actorPoints.at(-1)?.t;
      const lastCameraT = cameraPoints.at(-1)?.t;
      const durationTarget = obj?.meta?.duration_s;
      const lastTimesMatch =
        typeof lastActorT === "number" &&
        typeof lastCameraT === "number" &&
        Math.abs(lastActorT - durationTarget) < 1e-6 &&
        Math.abs(lastCameraT - durationTarget) < 1e-6;
      tests.push({ name: "Last keyframes at duration", pass: Boolean(lastTimesMatch) });

      tests.push({ name: "Spin count within 0..2", pass: spinCountLocal >= 0 && spinCountLocal <= 2 });

      const accessories = obj?.variables?.outfit?.accessories;
      tests.push({
        name: "Accessories array valid",
        pass: Array.isArray(accessories) && accessories.every((item: any) => typeof item === "string"),
      });

      let parsed: any = null;
      try {
        parsed = JSON.parse(JSON.stringify(obj));
      } catch (error) {
        parsed = null;
      }
      tests.push({ name: "JSON stringify/parse", pass: Boolean(parsed) });

      const metaOk =
        obj?.meta?.aspect === "9:16" &&
        obj?.meta?.resolution?.width === 1080 &&
        obj?.meta?.resolution?.height === 1920 &&
        obj?.meta?.fps === 24;
      tests.push({ name: "Meta: aspect/resolution/fps", pass: Boolean(metaOk) });

      const prohibited = obj?.style?.prohibited ?? [];
      tests.push({
        name: "Style prohibited flags",
        pass:
          Array.isArray(prohibited) &&
          ["text", "brands", "lens_dirt"].every((flag) => prohibited.includes(flag)),
      });

      const hasOrbit = cameraPoints.some((point: any) => point.mode === "short_orbit_left");
      tests.push({
        name: "Camera orbit presence",
        pass: spinCountLocal > 0 ? hasOrbit : !hasOrbit,
      });

      const firstActorT = actorPoints[0]?.t;
      const firstCameraT = cameraPoints[0]?.t;
      tests.push({ name: "First keyframes at t=0", pass: firstActorT === 0 && firstCameraT === 0 });

      tests.push({
        name: "Background locale valid",
        pass: (localeEnums as readonly string[]).includes(obj?.variables?.background?.locale),
      });

      tests.push({
        name: "Makeup style present",
        pass: typeof obj?.variables?.makeup?.style === "string" && obj?.variables?.makeup?.style.length > 0,
      });

      tests.push({
        name: "Background time of day valid",
        pass: (timeOfDayEnums as readonly string[]).includes(obj?.variables?.background?.time_of_day),
      });

      tests.push({
        name: "Background weather valid",
        pass: (weatherEnums as readonly string[]).includes(obj?.variables?.background?.weather),
      });

      const expectedPrimary = `${obj?.variables?.outfit?.color}_${obj?.variables?.outfit?.bikini_type}_bikini`;
      tests.push({
        name: "Outfit primary matches",
        pass: obj?.variables?.outfit?.primary === expectedPrimary,
      });

      tests.push({
        name: "Sequence notes mention walk",
        pass: typeof obj?.sequence?.notes === "string" && obj?.sequence?.notes.toLowerCase().includes("walk"),
      });

      const trimmedAccessories = accessories ?? [];
      const accessoriesTrimmed = Array.isArray(trimmedAccessories)
        ? trimmedAccessories.every(
            (value: any) => typeof value === "string" && value.trim().length > 0 && value.trim() === value
          )
        : false;
      tests.push({ name: "Accessories trimmed", pass: accessoriesTrimmed });

      const cameraFirstMode = cameraPoints[0]?.mode;
      tests.push({ name: "Camera starts backward dolly", pass: cameraFirstMode === "backward_dolly" });

      const sequenceNotesLength = typeof obj?.sequence?.notes === "string" ? obj.sequence.notes.length : 0;
      tests.push({ name: "Sequence notes length", pass: sequenceNotesLength > 10 });

      const hasHairDynamics = (obj?.style?.physics ?? []).includes("hair_dynamics");
      tests.push({ name: "Hair dynamics enabled", pass: hasHairDynamics });

      const hasTeak = (obj?.variables?.background?.surface_details ?? []).includes("teak_deck");
      tests.push({ name: "Deck contains teak", pass: hasTeak });

      const hasSmileAction = actorPoints.some(
        (point: any) => typeof point.action === "string" && point.action.includes("smile")
      );
      tests.push({ name: "Actor actions mention smile", pass: hasSmileAction });

      const poseHoldLast =
        typeof actorPoints.at(-1)?.action === "string" &&
        actorPoints.at(-1)?.action.includes("photo_pose_hold");
      tests.push({ name: "Last actor action is pose hold", pass: poseHoldLast });

      const sortedAccessories = Array.isArray(trimmedAccessories)
        ? [...trimmedAccessories].every((value: any, index: number, array: any[]) =>
            index === 0 || value.localeCompare(array[index - 1]) >= 0
          )
        : false;
      tests.push({ name: "Accessories alphabetical", pass: sortedAccessories });

      const lookIncludesAmbient = (obj?.style?.look ?? []).includes("soft_ambient");
      const lookIncludesGolden = (obj?.style?.look ?? []).includes("golden_hour_glow");
      tests.push({
        name: "Look includes ambient or golden",
        pass: lookIncludesAmbient || lookIncludesGolden,
      });

      const cameraLensRange = cameraPoints.every((point: any) => inRange(point.lens_mm, 35, 90));
      tests.push({ name: "Camera lens range", pass: cameraLensRange });

      const demeanorArray = obj?.variables?.model?.demeanor;
      tests.push({
        name: "Model demeanor array",
        pass: Array.isArray(demeanorArray) && demeanorArray.length > 0,
      });

      const jsonLength = JSON.stringify(obj).length;
      tests.push({
        name: "JSON length positive",
        pass: Number.isFinite(jsonLength) && jsonLength > 0,
      });

      const walkEndBeforePose = (marks.walk_end ?? 0) < (marks.pose_start ?? 1);
      tests.push({ name: "Walk ends before pose", pass: walkEndBeforePose });

      return tests;
    },
    [hasKeys, inRange]
  );

  const tests = useMemo(() => runTests(jsonObj), [jsonObj, runTests]);
  const jsonPretty = useMemo(() => JSON.stringify(jsonObj, null, 2), [jsonObj]);

  const copyJSON = useCallback(async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(jsonPretty);
        window?.alert?.("JSON copied to clipboard");
      }
    } catch (error) {
      console.error("Failed to copy JSON", error);
    }
  }, [jsonPretty]);

  const downloadJSON = useCallback(() => {
    try {
      const blob = new Blob([jsonPretty], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "yacht-bikini-sequence.json";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download JSON", error);
    }
  }, [jsonPretty]);

  const randomizeSubtle = useCallback(() => {
    setGait((prev) => ({
      ...prev,
      step_length_m: clamp(prev.step_length_m + (Math.random() - 0.5) * 0.02, 0.55, 0.85),
      cadence_spm: Math.round(clamp(prev.cadence_spm + (Math.random() - 0.5) * 2, 95, 125)),
    }));
    setMotion((prev) => ({
      ...prev,
      head_turn_deg: clamp(prev.head_turn_deg + (Math.random() - 0.5) * 4, 0, 45),
    }));
    setOutfit((prev) => ({
      ...prev,
      accessories: [...prev.accessories].sort(),
    }));
  }, []);

  const resetToPreset = useCallback(() => {
    applyPreset(preset);
  }, [applyPreset, preset]);

  const passCount = tests.filter((test) => test.pass).length;

  const containerClass = dark ? "ybjb-app dark" : "ybjb-app";

  return (
    <div className={containerClass} style={{ fontFamily: "sans-serif", padding: "1.5rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Yacht Bikini JSON Builder</h1>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" onClick={() => setDark((prev) => !prev)}>
            {dark ? "Light" : "Dark"}
          </button>
          <button type="button" onClick={randomizeSubtle}>
            Nudge
          </button>
          <button type="button" onClick={resetToPreset}>
            Reset
          </button>
        </div>
      </header>

      <main style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem", marginTop: "1.5rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Reference Setup</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <label>
                <span>Preset</span>
                <select value={preset} onChange={(event) => setPreset(event.target.value as PresetKey)}>
                  {Object.keys(PRESETS).map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Duration (s)</span>
                <input
                  type="range"
                  min={6}
                  max={15}
                  step={0.5}
                  value={duration}
                  onChange={(event) => setDuration(Number(event.target.value))}
                />
                <div>{duration.toFixed(1)}s</div>
              </label>
              <label>
                <span>Lens (mm)</span>
                <input
                  type="range"
                  min={35}
                  max={85}
                  step={1}
                  value={lens}
                  onChange={(event) => setLens(Number(event.target.value))}
                />
                <div>{lens} mm</div>
              </label>
              <label>
                <span>Spins</span>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={1}
                  value={spinCount}
                  onChange={(event) => setSpinCount(Number(event.target.value))}
                />
                <div>{spinCount}</div>
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                <span>Notes</span>
                <input value={notes} onChange={(event) => setNotes(event.target.value)} />
              </label>
            </div>
          </section>

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Beauty Profile</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
              <label>
                <span>Archetype</span>
                <select
                  value={beauty.archetype}
                  onChange={(event) => setBeauty({ ...beauty, archetype: event.target.value as any })}
                >
                  {beautyArchetypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Seasonal Palette</span>
                <select
                  value={beauty.seasonal_palette}
                  onChange={(event) => setBeauty({ ...beauty, seasonal_palette: event.target.value as any })}
                >
                  {seasonalPalettes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Skin Tone</span>
                <select
                  value={beauty.skin_tone}
                  onChange={(event) => setBeauty({ ...beauty, skin_tone: event.target.value as any })}
                >
                  {skinTones.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Undertone</span>
                <select
                  value={beauty.undertone}
                  onChange={(event) => setBeauty({ ...beauty, undertone: event.target.value as any })}
                >
                  {undertones.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Hair Style</span>
                <input value={hair.style} onChange={(event) => setHair({ ...hair, style: event.target.value })} />
              </label>
              <label>
                <span>Hair Color</span>
                <input value={hair.color} onChange={(event) => setHair({ ...hair, color: event.target.value })} />
              </label>
              <label>
                <span>Makeup</span>
                <input value={makeup} onChange={(event) => setMakeup(event.target.value)} />
              </label>
            </div>
          </section>

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Model &amp; Body</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <label>
                <span>Build</span>
                <select value={model.build} onChange={(event) => setModel({ ...model, build: event.target.value as any })}>
                  {buildEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Height (cm)</span>
                <input
                  type="range"
                  min={150}
                  max={190}
                  step={1}
                  value={model.height_cm}
                  onChange={(event) => setModel({ ...model, height_cm: Number(event.target.value) })}
                />
                <div>{model.height_cm} cm</div>
              </label>
              <label>
                <span>Bust Proportion</span>
                <select
                  value={bust.proportion}
                  onChange={(event) => setBust({ ...bust, proportion: event.target.value as any })}
                >
                  {bustEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Bust Scale</span>
                <input
                  type="range"
                  min={0.85}
                  max={1.25}
                  step={0.01}
                  value={bust.scale}
                  onChange={(event) => setBust({ ...bust, scale: Number(event.target.value) })}
                />
                <div>{fmt(bust.scale, 2)}</div>
              </label>
              <label>
                <span>Hips Scale</span>
                <input
                  type="range"
                  min={0.9}
                  max={1.3}
                  step={0.01}
                  value={hips.scale}
                  onChange={(event) => setHips({ ...hips, scale: Number(event.target.value) })}
                />
                <div>{fmt(hips.scale)}</div>
              </label>
              <label>
                <span>Glutes Scale</span>
                <input
                  type="range"
                  min={0.8}
                  max={1.3}
                  step={0.01}
                  value={glutes.scale}
                  onChange={(event) => setGlutes({ ...glutes, scale: Number(event.target.value) })}
                />
                <div>{fmt(glutes.scale)}</div>
              </label>
              <label>
                <span>Waist Cinch</span>
                <select value={waist.cinch} onChange={(event) => setWaist({ ...waist, cinch: event.target.value as any })}>
                  {waistEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>WHR</span>
                <input
                  type="range"
                  min={0.6}
                  max={0.9}
                  step={0.01}
                  value={waist.waist_to_hip_ratio}
                  onChange={(event) =>
                    setWaist({ ...waist, waist_to_hip_ratio: Number(event.target.value) })
                  }
                />
                <div>{fmt(waist.waist_to_hip_ratio)}</div>
              </label>
              <label>
                <span>WBR</span>
                <input
                  type="range"
                  min={0.6}
                  max={1}
                  step={0.01}
                  value={waist.waist_to_bust_ratio}
                  onChange={(event) =>
                    setWaist({ ...waist, waist_to_bust_ratio: Number(event.target.value) })
                  }
                />
                <div>{fmt(waist.waist_to_bust_ratio)}</div>
              </label>
              <label>
                <span>Leg Length Ratio</span>
                <input
                  type="range"
                  min={0.46}
                  max={0.55}
                  step={0.005}
                  value={legs.leg_length_ratio}
                  onChange={(event) => setLegs({ leg_length_ratio: Number(event.target.value) })}
                />
                <div>{fmt(legs.leg_length_ratio, 3)}</div>
              </label>
            </div>
          </section>

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Gait &amp; Motion</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <label>
                <span>Energy</span>
                <select value={gait.energy} onChange={(event) => setGait({ ...gait, energy: event.target.value as any })}>
                  {energyEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Step Length (m)</span>
                <input
                  type="range"
                  min={0.55}
                  max={0.85}
                  step={0.01}
                  value={gait.step_length_m}
                  onChange={(event) => setGait({ ...gait, step_length_m: Number(event.target.value) })}
                />
                <div>{fmt(gait.step_length_m)}</div>
              </label>
              <label>
                <span>Cadence (spm)</span>
                <input
                  type="range"
                  min={95}
                  max={125}
                  step={1}
                  value={gait.cadence_spm}
                  onChange={(event) => setGait({ ...gait, cadence_spm: Number(event.target.value) })}
                />
                <div>{gait.cadence_spm} spm</div>
              </label>
              <label>
                <span>Speed (m/s)</span>
                <input
                  type="range"
                  min={0.85}
                  max={1.35}
                  step={0.01}
                  value={gait.speed_mps}
                  onChange={(event) => setGait({ ...gait, speed_mps: Number(event.target.value) })}
                />
                <div>{fmt(gait.speed_mps)}</div>
              </label>
              <label>
                <span>Motion Amplitude</span>
                <select
                  value={motion.amplitude}
                  onChange={(event) => setMotion({ ...motion, amplitude: event.target.value as any })}
                >
                  {amplitudeEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Arm Swing</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={motion.arm_swing_norm}
                  onChange={(event) => setMotion({ ...motion, arm_swing_norm: Number(event.target.value) })}
                />
                <div>{fmt(motion.arm_swing_norm)}</div>
              </label>
              <label>
                <span>Head Turn (°)</span>
                <input
                  type="range"
                  min={0}
                  max={45}
                  step={1}
                  value={motion.head_turn_deg}
                  onChange={(event) => setMotion({ ...motion, head_turn_deg: Number(event.target.value) })}
                />
                <div>{fmt(motion.head_turn_deg, 0)}°</div>
              </label>
            </div>
          </section>

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Outfit &amp; Scene</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem" }}>
              <label>
                <span>Bikini Type</span>
                <select
                  value={outfit.bikini_type}
                  onChange={(event) => setOutfit({ ...outfit, bikini_type: event.target.value as any })}
                >
                  {bikiniTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Coverage</span>
                <select
                  value={outfit.coverage}
                  onChange={(event) => setOutfit({ ...outfit, coverage: event.target.value as any })}
                >
                  {bikiniCoverage.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Color</span>
                <input value={outfit.color} onChange={(event) => setOutfit({ ...outfit, color: event.target.value })} />
              </label>
              <label>
                <span>Footwear</span>
                <select
                  value={outfit.footwear}
                  onChange={(event) => setOutfit({ ...outfit, footwear: event.target.value as any })}
                >
                  {footwearEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ gridColumn: "1 / -1" }}>
                <span>Accessories (comma separated)</span>
                <input
                  value={outfit.accessories.join(", ")}
                  onChange={(event) =>
                    setOutfit({
                      ...outfit,
                      accessories: event.target.value
                        .split(",")
                        .map((value) => value.trim())
                        .filter(Boolean)
                        .sort(),
                    })
                  }
                />
              </label>
              <label>
                <span>Yacht Area</span>
                <select
                  value={background.locale}
                  onChange={(event) => setBackground({ ...background, locale: event.target.value as any })}
                >
                  {localeEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Time of Day</span>
                <select
                  value={background.time_of_day}
                  onChange={(event) => setBackground({ ...background, time_of_day: event.target.value as any })}
                >
                  {timeOfDayEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Weather</span>
                <select
                  value={background.weather}
                  onChange={(event) => setBackground({ ...background, weather: event.target.value as any })}
                >
                  {weatherEnums.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {warnings.length > 0 && (
            <section style={{ border: "1px solid #f59e0b", borderRadius: "0.75rem", padding: "1rem" }}>
              <h2 style={{ color: "#b45309" }}>Validation warnings</h2>
              <ul>
                {warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </section>
          )}

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Live JSON</h2>
            <pre
              style={{
                background: "#111",
                color: "#f9fafb",
                padding: "1rem",
                borderRadius: "0.75rem",
                maxHeight: "400px",
                overflow: "auto",
              }}
            >
              {jsonPretty}
            </pre>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <button type="button" onClick={copyJSON}>
                Copy JSON
              </button>
              <button type="button" onClick={downloadJSON}>
                Download
              </button>
            </div>
          </section>

          <section style={{ border: "1px solid #ccc", padding: "1rem", borderRadius: "0.75rem" }}>
            <h2>Self Tests</h2>
            <div style={{ marginBottom: "0.5rem" }}>
              {passCount}/{tests.length} passing
            </div>
            <ul style={{ display: "grid", gap: "0.35rem" }}>
              {tests.map((test, index) => (
                <li key={index} style={{ color: test.pass ? "#047857" : "#b91c1c" }}>
                  ● {test.name}
                  {!test.pass && test.message ? ` — ${test.message}` : ""}
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </main>
    </div>
  );
}

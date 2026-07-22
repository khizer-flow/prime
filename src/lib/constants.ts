import { Shield, Wind, Zap, Activity } from "lucide-react";

export interface WorkoutMode {
  id: string;
  label: string;
  icon: any;
  color: string;
  description: string;
  subRoutes: { id: string; label: string; description: string }[];
}

export const WORKOUT_MODES: WorkoutMode[] = [
  {
    id: "strength",
    label: "STRENGTH",
    icon: Shield,
    color: "#FFD700",
    description: "Build raw power and muscle mass",
    subRoutes: [
      { id: "weight-gain", label: "WEIGHT GAIN", description: "Caloric surplus training for mass" },
      { id: "muscle-building", label: "MUSCLE BUILDING", description: "Hypertrophy-focused split training" },
      { id: "powerlifting", label: "POWERLIFTING", description: "Compound lifts & max strength" },
    ],
  },
  {
    id: "cardio",
    label: "CARDIO",
    icon: Wind,
    color: "#00FF66",
    description: "Boost endurance and cardiovascular health",
    subRoutes: [
      { id: "running", label: "RUNNING", description: "Road, trail & track sessions" },
      { id: "cycling", label: "CYCLING", description: "Indoor & outdoor cycling" },
      { id: "swimming", label: "SWIMMING", description: "Pool & open water training" },
    ],
  },
  {
    id: "hiit",
    label: "HIIT",
    icon: Zap,
    color: "#ff6633",
    description: "High intensity interval training",
    subRoutes: [
      { id: "circuit", label: "CIRCUIT TRAINING", description: "Full-body circuit rotations" },
      { id: "tabata", label: "TABATA", description: "20s on / 10s off protocol" },
      { id: "crossfit", label: "CROSSFIT", description: "WOD-style functional fitness" },
    ],
  },
  {
    id: "flexibility",
    label: "FLEXIBILITY",
    icon: Activity,
    color: "#00ccff",
    description: "Improve mobility and recovery",
    subRoutes: [
      { id: "yoga", label: "YOGA", description: "Flow, power & restorative yoga" },
      { id: "stretching", label: "STRETCHING", description: "Dynamic & static stretching" },
      { id: "mobility", label: "MOBILITY", description: "Joint health & movement prep" },
    ],
  },
];

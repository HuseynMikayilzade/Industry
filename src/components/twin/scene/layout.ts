import * as THREE from 'three';

/**
 * Shared scene geometry (world units ≈ metres). Platform top is y = 0.
 * Layout, left → right: drain (x≈-3.65) · outlet valve · tank (x=0) · support · pump skid (x≈3.3…5.0).
 */

/** Default camera position — Bounds keeps this viewing direction when fitting. */
export const CAMERA_POS: [number, number, number] = [3.5, 4.2, 10];

/** Azimuth of the camera around the Y axis, in CylinderGeometry theta convention (x = sinθ, z = cosθ). */
const CAMERA_AZIMUTH = Math.atan2(CAMERA_POS[0], CAMERA_POS[2]);

/** 90° cutaway opening centred on the camera; the steel shell covers the remaining 270°. */
export const GAP_LENGTH = Math.PI / 2;
export const GAP_START = CAMERA_AZIMUTH - GAP_LENGTH / 2;
export const SHELL_START = GAP_START + GAP_LENGTH;
export const SHELL_LENGTH = Math.PI * 2 - GAP_LENGTH;

// Tank
export const TANK_R = 1.3;
export const TANK_H = 3.0;
export const TANK_BOTTOM = 0.7;
export const TANK_TOP = TANK_BOTTOM + TANK_H;
export const WATER_R = TANK_R - 0.03;

// Pipes
export const PIPE_R = 0.08;
export const FLANGE_R = 0.15;
export const FLANGE_T = 0.045;
export const ELBOW_R = 0.25;

// Pump skid
export const PUMP_X = 3.3; // volute centre / discharge riser axis
export const PUMP_Y = 0.55; // shaft centre line height
export const SUCTION_X = 2.7; // vertical supply stub
export const RISER_TOP = 3.95; // riser end, elbow start
export const RUN_Y = 4.2; // top horizontal run height
export const INLET_NOZZLE_X = 0.75; // tank top nozzle
export const INLET_VALVE_Y = 2.3; // inlet valve centre on riser

// Outlet
export const OUTLET_Y = 0.95;
export const OUTLET_VALVE_X = -2.3;
export const OUTLET_ELBOW_X = -3.4;
export const DRAIN_X = OUTLET_ELBOW_X - ELBOW_R;

/** Half-length of a valve assembly along its pipe axis (flange face to flange face / 2). */
export const VALVE_HALF = 0.2;

/** Points along a 90° elbow in the XY plane (z = 0), from angle a0 to a1 around (cx, cy). */
function elbowPoints(cx: number, cy: number, a0: number, a1: number, n = 6): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 1; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(new THREE.Vector3(cx + ELBOW_R * Math.cos(a), cy + ELBOW_R * Math.sin(a), 0));
  }
  return pts;
}

/** Flow path: floor supply → pump → riser → top run → tank top nozzle. */
export const INLET_PATH: THREE.Vector3[] = [
  new THREE.Vector3(SUCTION_X, 0.05, 0),
  new THREE.Vector3(SUCTION_X, PUMP_Y - ELBOW_R, 0),
  ...elbowPoints(SUCTION_X + ELBOW_R, PUMP_Y - ELBOW_R, Math.PI, Math.PI / 2),
  new THREE.Vector3(SUCTION_X + ELBOW_R, PUMP_Y, 0),
  new THREE.Vector3(PUMP_X, PUMP_Y, 0),
  new THREE.Vector3(PUMP_X, RISER_TOP, 0),
  ...elbowPoints(PUMP_X - ELBOW_R, RISER_TOP, 0, Math.PI / 2),
  new THREE.Vector3(PUMP_X - ELBOW_R, RUN_Y, 0),
  new THREE.Vector3(INLET_NOZZLE_X + ELBOW_R, RUN_Y, 0),
  ...elbowPoints(INLET_NOZZLE_X + ELBOW_R, RISER_TOP, Math.PI / 2, Math.PI),
  new THREE.Vector3(INLET_NOZZLE_X, RISER_TOP, 0),
  new THREE.Vector3(INLET_NOZZLE_X, TANK_TOP - 0.15, 0),
];

/** Flow path: tank bottom side nozzle → outlet valve → elbow → drain. */
export const OUTLET_PATH: THREE.Vector3[] = [
  new THREE.Vector3(-TANK_R + 0.15, OUTLET_Y, 0),
  new THREE.Vector3(OUTLET_ELBOW_X, OUTLET_Y, 0),
  ...elbowPoints(OUTLET_ELBOW_X, OUTLET_Y - ELBOW_R, Math.PI / 2, Math.PI),
  new THREE.Vector3(DRAIN_X, OUTLET_Y - ELBOW_R, 0),
  new THREE.Vector3(DRAIN_X, 0.22, 0),
];

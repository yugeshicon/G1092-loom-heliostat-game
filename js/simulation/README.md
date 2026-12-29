# Simulation Modules (`js/simulation/`)

Dedicated directory for modular simulation subsystems expanding beyond the core optical raytracer (`js/optics.js`) and loop (`js/game.js`) — e.g., warp-thread tension oscillation, gear train kinematics, solar clock/golden-hour scoring, and achievement evaluation.

All simulation modules must stay pure (no DOM dependencies) so they remain testable headlessly.

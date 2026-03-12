/**
 * Traffic Light FSM Example
 *
 * Demonstrates a simple traffic light state machine with:
 * - States: RED, YELLOW, GREEN
 * - Events: TIMER (automatic transition), EMERGENCY (force to RED)
 *
 * State diagram:
 *   RED --TIMER--> GREEN --TIMER--> YELLOW --TIMER--> RED
 *         ^                                            |
 *         |______________ EMERGENCY ___________________|
 */

import { createFSMBuilder, InvalidTransitionError } from "../src/index.ts";

// Build the traffic light FSM using fluent API
const trafficLightFSM = createFSMBuilder()
  // Define states
  .addState("RED")
  .addState("YELLOW")
  .addState("GREEN")
  // Define events
  .addEvent("TIMER")
  .addEvent("EMERGENCY")
  // Define transitions
  .addTransition("RED", "TIMER", "GREEN")
  .addTransition("GREEN", "TIMER", "YELLOW")
  .addTransition("YELLOW", "TIMER", "RED")
  // Emergency transitions - any state can go to RED
  .addTransition("GREEN", "EMERGENCY", "RED")
  .addTransition("YELLOW", "EMERGENCY", "RED")
  // Build with initial state
  .build("RED");

console.log("=== Traffic Light FSM Demo ===\n");

console.log("--- Normal Cycle ---");
console.log(`Initial state: ${trafficLightFSM.currentState}`);

// simulate normal traffic light cycle
trafficLightFSM.dispatch("TIMER");
console.log(`After TIMER: ${trafficLightFSM.currentState}`); // GREEN

trafficLightFSM.dispatch("TIMER");
console.log(`After TIMER: ${trafficLightFSM.currentState}`); // YELLOW

trafficLightFSM.dispatch("TIMER");
console.log(`After TIMER: ${trafficLightFSM.currentState}`); // RED

console.log("\n--- Emergency Scenario ---");

// Go to GREEN first
trafficLightFSM.dispatch("TIMER");
console.log(`Current state: ${trafficLightFSM.currentState}`); // GREEN

// cuz emergency, force to RED
trafficLightFSM.dispatch("EMERGENCY");
console.log(`After EMERGENCY: ${trafficLightFSM.currentState}`); // RED

// safe transition with canTransition
console.log("\n--- Safe Transition Check ---");

console.log(`Current state: ${trafficLightFSM.currentState}`);
console.log(`Can dispatch TIMER? ${trafficLightFSM.canTransition("TIMER")}`); // true
console.log(
  `Can dispatch EMERGENCY? ${trafficLightFSM.canTransition("EMERGENCY")}`,
); // false (already RED)

// tryDispatch for Error Handling
console.log("\n--- Try Dispatch (No Throw) ---");

const result = trafficLightFSM.tryDispatch("EMERGENCY");
if (result.success) {
  console.log(`Transitioned to: ${result.state}`);
} else {
  console.log(`Failed: ${result.error.message}`);
}

// compile time errors
console.log("\n--- Type Safety Demo ---");

// uncomment these to see compile-time errors:

// ERROR: "INVALID_STATE" is not a valid state
// trafficLightFSM.dispatch("INVALID_EVENT");

// createFSMBuilder()
//   .addState("A")
//   .addEvent("GO")
//   .addTransition("B", "GO", "A"); // "B" doesn't exist!

console.log("Type safety is enforced at compile-time!");
console.log(
  "Try uncommenting the invalid code above to see TypeScript errors.",
);

// get available states and events

console.log("\n--- FSM Metadata ---");
console.log(`States: ${[...trafficLightFSM.states].join(", ")}`);
console.log(`Events: ${[...trafficLightFSM.events].join(", ")}`);

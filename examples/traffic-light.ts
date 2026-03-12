/**
 * Traffic Light FSM Example
 *
 * State diagram:
 *   RED --next--> GREEN --next--> YELLOW --next--> RED
 */

import { FSMBuilder } from "../src/index.ts";

const trafficLightBuilder = FSMBuilder.create()
  .addEvent<"next">()
  .addEvent<"emergency">()

  .addState("red")
  .addState("green")
  .addState("yellow")

  .addTransition("red", "next", "green")
  .addTransition("green", "next", "yellow")
  .addTransition("yellow", "next", "red")
  .addTransition("green", "emergency", "red")
  .addTransition("yellow", "emergency", "red");

async function main() {
  const fsm = trafficLightBuilder.build("green");

  console.log(fsm.stateData); // ['green']
  await fsm.dispatch("next");
  console.log(fsm.stateData); // ['yellow']
  await fsm.dispatch("next");
  console.log(fsm.stateData); // ['red']
  await fsm.dispatch("next");
  console.log(fsm.stateData); // ['green']

  // emergency from green -> red
  await fsm.dispatch("emergency");
  console.log(fsm.stateData); // ['red']

  // type-safe: uncomment to see compile error
  // await fsm.dispatch("invalid-event");

  // type-safe feature: uncomment to see compile error
  // FSMBuilder.create()
  //   .addState("a")
  //   .addEvent<"go">()
  //   .addTransition("b", "go", "a"); // "b" doesn't exist
}

main();

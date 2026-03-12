import type { Simplify } from "type-fest";

/**
 * Map of state names to their associated data types
 */
type StateDataMap = Record<string, unknown>;

/**
 * Map of event names to their associated payload types
 */
type EventDataMap = Record<string, unknown>;

/**
 * Transition definition from one state to another via an event
 */
interface TransitionDefinition<
  SourceStateName extends string,
  TargetStateName extends string,
  EventName extends string,
> {
  from: SourceStateName;
  to: TargetStateName;
  on: EventName;
}

type TransitionTable<
  States extends StateDataMap,
  Events extends EventDataMap,
> = Map<keyof States, Map<keyof Events, keyof States>>;

export class FSMError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "FSMError";
    this.cause = cause;
  }
}

export class InvalidTransitionError extends FSMError {
  constructor(
    public readonly currentState: string,
    public readonly event: string,
    cause?: unknown,
  ) {
    super(
      `Invalid transition: no transition defined from state "${currentState}" on event "${event}"`,
      cause,
    );
    this.name = "InvalidTransitionError";
  }
}

export class InvalidStateError extends FSMError {
  constructor(
    public readonly stateName: string,
    cause?: unknown,
  ) {
    super(`Invalid state: "${stateName}" is not defined`, cause);
    this.name = "InvalidStateError";
  }
}

export class FSM<
  States extends StateDataMap,
  Events extends EventDataMap,
  CurrentStateName extends keyof States = keyof States,
> {
  private readonly _states: Set<keyof States>;
  private readonly _events: Set<keyof Events>;
  private readonly _transitions: TransitionTable<States, Events>;
  private _currentState: CurrentStateName;

  constructor(
    states: Set<keyof States>,
    events: Set<keyof Events>,
    transitions: TransitionTable<States, Events>,
    initialState: CurrentStateName,
  ) {
    this._states = states;
    this._events = events;
    this._transitions = transitions;
    this._currentState = initialState;
  }

  /**
   * Get the current state name
   */
  get currentState(): CurrentStateName {
    return this._currentState;
  }

  /**
   * Get all defined states
   */
  get states(): ReadonlySet<keyof States> {
    return this._states;
  }

  /**
   * Get all defined events
   */
  get events(): ReadonlySet<keyof Events> {
    return this._events;
  }

  /**
   * Check if a transition is valid from current state with given event
   */
  canTransition<EventName extends keyof Events>(event: EventName): boolean {
    const stateTransitions = this._transitions.get(this._currentState);
    if (!stateTransitions) return false;
    return stateTransitions.has(event);
  }

  /**
   * Get the target state for a given event from current state (without transitioning)
   */
  getNextState<EventName extends keyof Events>(
    event: EventName,
  ): keyof States | undefined {
    const stateTransitions = this._transitions.get(this._currentState);
    if (!stateTransitions) return undefined;
    return stateTransitions.get(event);
  }

  /**
   * Dispatch an event to trigger a state transition
   */
  dispatch<EventName extends keyof Events>(event: EventName): keyof States {
    const nextState = this.getNextState(event);

    if (nextState === undefined) {
      throw new InvalidTransitionError(
        String(this._currentState),
        String(event),
      );
    }

    this._currentState = nextState as CurrentStateName;
    return nextState;
  }

  /**
   * Try to dispatch an event, returns success status instead of throwing
   */
  tryDispatch<EventName extends keyof Events>(
    event: EventName,
  ):
    | { success: true; state: keyof States }
    | { success: false; error: InvalidTransitionError } {
    try {
      const state = this.dispatch(event);
      return { success: true, state };
    } catch (error) {
      if (error instanceof InvalidTransitionError) {
        return { success: false, error };
      }
      throw error;
    }
  }
}

export class FSMBuilder<
  States extends StateDataMap = Record<string, never>,
  Events extends EventDataMap = Record<string, never>,
> {
  private readonly _states: Set<string>;
  private readonly _events: Set<string>;
  private readonly _transitions: Map<string, Map<string, string>>;

  constructor() {
    this._states = new Set();
    this._events = new Set();
    this._transitions = new Map();
  }

  /**
   * Clone the transition table to prevent reference leaking
   */
  private cloneTransitionTable(): Map<string, Map<string, string>> {
    const cloned = new Map<string, Map<string, string>>();
    for (const [state, eventMap] of this._transitions) {
      cloned.set(state, new Map(eventMap));
    }
    return cloned;
  }

  /**
   * Add a new state to the FSM
   * @overload Add state with data type
   */
  addState<StateName extends string, StateData = undefined>(
    name: StateName,
  ): FSMBuilder<Simplify<States & Record<StateName, StateData>>, Events> {
    const newBuilder = new FSMBuilder<
      Simplify<States & Record<StateName, StateData>>,
      Events
    >();

    // Copy existing data
    for (const state of this._states) {
      (newBuilder._states as Set<string>).add(state);
    }
    for (const event of this._events) {
      (newBuilder._events as Set<string>).add(event);
    }

    // Clone transitions
    for (const [state, eventMap] of this._transitions) {
      (newBuilder._transitions as Map<string, Map<string, string>>).set(
        state,
        new Map(eventMap),
      );
    }

    // Add new state
    (newBuilder._states as Set<string>).add(name);

    return newBuilder;
  }

  /**
   * Add a new event to the FSM
   */
  addEvent<EventName extends string, EventPayload = undefined>(
    name: EventName,
  ): FSMBuilder<States, Simplify<Events & Record<EventName, EventPayload>>> {
    const newBuilder = new FSMBuilder<
      States,
      Simplify<Events & Record<EventName, EventPayload>>
    >();

    // Copy existing data
    for (const state of this._states) {
      (newBuilder._states as Set<string>).add(state);
    }
    for (const event of this._events) {
      (newBuilder._events as Set<string>).add(event);
    }

    // Clone transitions
    for (const [state, eventMap] of this._transitions) {
      (newBuilder._transitions as Map<string, Map<string, string>>).set(
        state,
        new Map(eventMap),
      );
    }

    // Add new event
    (newBuilder._events as Set<string>).add(name);

    return newBuilder;
  }

  /**
   * Add a transition between states
   */
  addTransition<
    SourceStateName extends keyof States & string,
    TargetStateName extends keyof States & string,
    EventName extends keyof Events & string,
  >(
    from: SourceStateName,
    on: EventName,
    to: TargetStateName,
  ): FSMBuilder<States, Events> {
    const newBuilder = new FSMBuilder<States, Events>();

    // Copy existing data
    for (const state of this._states) {
      (newBuilder._states as Set<string>).add(state);
    }
    for (const event of this._events) {
      (newBuilder._events as Set<string>).add(event);
    }

    // Clone transitions
    for (const [state, eventMap] of this._transitions) {
      (newBuilder._transitions as Map<string, Map<string, string>>).set(
        state,
        new Map(eventMap),
      );
    }

    // Add new transition
    if (!newBuilder._transitions.has(from)) {
      newBuilder._transitions.set(from, new Map());
    }
    newBuilder._transitions.get(from)!.set(on, to);

    return newBuilder;
  }

  /**
   * Build the FSM with an initial state
   */
  build<InitialStateName extends keyof States & string>(
    initialState: InitialStateName,
  ): FSM<States, Events, InitialStateName> {
    if (!this._states.has(initialState)) {
      throw new InvalidStateError(initialState);
    }

    return new FSM<States, Events, InitialStateName>(
      this._states as Set<keyof States>,
      this._events as Set<keyof Events>,
      this._transitions as TransitionTable<States, Events>,
      initialState,
    );
  }
}

/**
 * Create a new FSM Builder
 */
export function createFSMBuilder(): FSMBuilder {
  return new FSMBuilder();
}

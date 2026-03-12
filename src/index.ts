import type { Simplify } from "type-fest";

type StateDataMap = Record<string, unknown>;
type EventDataMap = Record<string, unknown>;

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
    super(`No transition from "${currentState}" on "${event}"`, cause);
    this.name = "InvalidTransitionError";
  }
}

export class InvalidStateError extends FSMError {
  constructor(
    public readonly stateName: string,
    cause?: unknown,
  ) {
    super(`State "${stateName}" is not defined`, cause);
    this.name = "InvalidStateError";
  }
}

export class FSM<
  States extends StateDataMap,
  Events extends EventDataMap,
  CurrentStateName extends keyof States = keyof States,
> {
  private _currentState: CurrentStateName;
  private readonly _transitions: TransitionTable<States, Events>;

  constructor(
    transitions: TransitionTable<States, Events>,
    initialState: CurrentStateName,
  ) {
    this._transitions = transitions;
    this._currentState = initialState;
  }

  get stateData(): [CurrentStateName] {
    return [this._currentState];
  }

  get currentState(): CurrentStateName {
    return this._currentState;
  }

  canDispatch<EventName extends keyof Events>(event: EventName): boolean {
    const stateTransitions = this._transitions.get(this._currentState);
    if (!stateTransitions) return false;
    return stateTransitions.has(event);
  }

  async dispatch<EventName extends keyof Events>(
    event: EventName,
  ): Promise<keyof States> {
    const stateTransitions = this._transitions.get(this._currentState);
    const nextState = stateTransitions?.get(event);

    if (nextState === undefined) {
      throw new InvalidTransitionError(
        String(this._currentState),
        String(event),
      );
    }

    this._currentState = nextState as CurrentStateName;
    return nextState;
  }

  async tryDispatch<EventName extends keyof Events>(
    event: EventName,
  ): Promise<
    | { ok: true; state: keyof States }
    | { ok: false; error: InvalidTransitionError }
  > {
    try {
      const state = await this.dispatch(event);
      return { ok: true, state };
    } catch (error) {
      if (error instanceof InvalidTransitionError) {
        return { ok: false, error };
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
  private readonly _transitions: Map<string, Map<string, string>>;

  private constructor() {
    this._states = new Set();
    this._transitions = new Map();
  }

  static create(): FSMBuilder {
    return new FSMBuilder();
  }

  private clone<S extends StateDataMap, E extends EventDataMap>(): FSMBuilder<S, E> {
    const builder = new FSMBuilder<S, E>();
    for (const state of this._states) {
      (builder._states as Set<string>).add(state);
    }
    for (const [state, eventMap] of this._transitions) {
      (builder._transitions as Map<string, Map<string, string>>).set(
        state,
        new Map(eventMap),
      );
    }
    return builder;
  }

  addState<StateName extends string>(
    name: StateName,
  ): FSMBuilder<Simplify<States & Record<StateName, undefined>>, Events> {
    const builder = this.clone<
      Simplify<States & Record<StateName, undefined>>,
      Events
    >();
    (builder._states as Set<string>).add(name);
    return builder;
  }

  addEvent<EventName extends string>(): FSMBuilder<
    States,
    Simplify<Events & Record<EventName, undefined>>
  > {
    return this.clone<States, Simplify<Events & Record<EventName, undefined>>>();
  }

  addTransition<
    FromState extends keyof States & string,
    EventName extends keyof Events & string,
    ToState extends keyof States & string,
  >(from: FromState, event: EventName, to: ToState): FSMBuilder<States, Events> {
    const builder = this.clone<States, Events>();

    if (!builder._transitions.has(from)) {
      builder._transitions.set(from, new Map());
    }
    builder._transitions.get(from)!.set(event, to);

    return builder;
  }

  build<InitialState extends keyof States & string>(
    initialState: InitialState,
  ): FSM<States, Events, InitialState> {
    if (!this._states.has(initialState)) {
      throw new InvalidStateError(initialState);
    }

    return new FSM<States, Events, InitialState>(
      this._transitions as TransitionTable<States, Events>,
      initialState,
    );
  }
}

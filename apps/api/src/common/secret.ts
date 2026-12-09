const REDACTED = "[redacted]";
const NODE_INSPECT = Symbol.for("nodejs.util.inspect.custom");

/** The values live outside the object, so copying or spreading a Secret copies nothing. */
const values = new WeakMap<Secret, string>();

/**
 * A secret that cannot be printed by accident (P-13). Logging it, turning it into JSON, putting it
 * in a template string or inspecting it all give "[redacted]". The only way to read the value is
 * reveal(), which belongs where the secret is used (a hash, a signature) and never where it is logged.
 */
export class Secret {
  constructor(value: string) {
    values.set(this, value);
  }

  reveal(): string {
    const value = values.get(this);
    if (value === undefined) throw new Error("a secret has no value");
    return value;
  }

  toJSON(): string {
    return REDACTED;
  }

  toString(): string {
    return REDACTED;
  }

  [NODE_INSPECT](): string {
    return REDACTED;
  }
}

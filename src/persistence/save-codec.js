(function (root) {
  function serialize(state, overrides = {}) {
    const objects = [];
    const references = new Map();
    function encode(value) {
      if (value === undefined) return { special: 'undefined' };
      if (typeof value === 'number' && (!Number.isFinite(value) || Object.is(value, -0))) {
        return { special: Object.is(value, -0) ? '-0' : String(value) };
      }
      if (value === null || ['number', 'string', 'boolean'].includes(typeof value)) return value;
      if (typeof value !== 'object') throw new Error(`Unsupported save value: ${typeof value}`);
      if (references.has(value)) return { ref: references.get(value) };
      const ref = objects.length;
      references.set(value, ref);
      const type = value instanceof Set ? 'Set' : Array.isArray(value) ? 'Array' : 'Object';
      const prototype = Object.getPrototypeOf(value);
      if (type === 'Object' && prototype !== Object.prototype && prototype !== null) {
        throw new Error('Unsupported object in save state');
      }
      const entry = { type, value: null };
      objects.push(entry);
      entry.value = type === 'Object'
        ? Object.fromEntries(Object.entries(value === state ? { ...value, ...overrides } : value)
          .map(([key, item]) => [key, encode(item)]))
        : type === 'Set' ? [...value].map(encode)
          : Array.from({ length: value.length }, (_, index) =>
            Object.hasOwn(value, index) ? encode(value[index]) : { special: 'hole' });
      return { ref };
    }
    const root = encode(state);
    return JSON.stringify({ format: 'horde-graph-v2', root, objects });
  }

  function deserialize(savedState) {
    const saved = JSON.parse(savedState, (_, value) => value?.__saveType === 'Set' ? new Set(value.values) : value);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Invalid save state');
    if (!Object.hasOwn(saved, 'format')) return saved;
    const version2 = saved.format === 'horde-graph-v2';
    if (!version2 && saved.format !== 'horde-graph-v1') throw new Error('Unsupported save format');
    const objects = saved.objects.map(entry => {
      if (entry.type === 'Set') return new Set();
      if (entry.type === 'Array') return [];
      if (entry.type === 'Object') return {};
      throw new Error('Unsupported saved object type');
    });
    function decode(value) {
      if (!value || typeof value !== 'object') return value;
      if (version2 && Object.hasOwn(value, 'special')) {
        switch (value.special) {
          case 'undefined': return undefined;
          case 'Infinity': return Infinity;
          case '-Infinity': return -Infinity;
          case 'NaN': return NaN;
          case '-0': return -0;
          default: throw new Error('Invalid special save value');
        }
      }
      if (!Number.isInteger(value.ref) || !objects[value.ref]) throw new Error('Invalid saved object reference');
      return objects[value.ref];
    }
    saved.objects.forEach((entry, index) => {
      const target = objects[index];
      if (entry.type === 'Object') {
        Object.entries(entry.value).forEach(([key, value]) => {
          Object.defineProperty(target, key, { value: decode(value), enumerable: true, writable: true, configurable: true });
        });
      } else {
        entry.value.forEach(value => {
          if (entry.type === 'Set') target.add(decode(value));
          else if (version2 && value?.special === 'hole') target.length++;
          else target.push(decode(value));
        });
      }
    });
    return decode(saved.root);
  }

  root.FTHSaveCodec = {
    serialize, deserialize
  };
})(window);

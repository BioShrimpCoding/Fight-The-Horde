(function (root) {
  class SaveStorage {
    constructor({ slotCount, slotsKey, lastSlotKey, readLocalValue, getLocalStorageValue, setLocalValue, getIndexedDB, getLocks, log }) {
      this.slotCount = slotCount;
      this.slotsKey = slotsKey;
      this.lastSlotKey = lastSlotKey;
      this.readLocalValue = readLocalValue;
      this.getLocalStorageValue = getLocalStorageValue;
      this.setLocalValue = setLocalValue;
      this.getIndexedDB = getIndexedDB;
      this.getLocks = getLocks;
      this.log = log;
      this.data = this.readLocalSaveData();
      this.ready = this.sync();
      this.queue = this.ready;
    }

    readLocalSaveData() {
      const empty = { slots: Array(this.slotCount).fill(null), lastSlot: null, revision: 0 };
      try {
        const saved = JSON.parse(this.readLocalValue(this.slotsKey) || '[]');
        const slots = Array.isArray(saved) ? saved : saved.slots;
        if (!Array.isArray(slots)) throw new Error('Invalid save slot data');
        const last = Array.isArray(saved) ? this.readLocalValue(this.lastSlotKey) : saved.lastSlot;
        return {
          slots: empty.slots.map((_, index) => slots[index] || null),
          lastSlot: last == null ? null : Number(last),
          revision: Number(saved.revision) || 0
        };
      } catch (error) {
        this.log('ERROR', 'Unable to read save slots', error.message);
        return empty;
      }
    }

    accessDatabase(change) {
      const indexedDB = this.getIndexedDB();
      if (!indexedDB) return Promise.reject(new Error('IndexedDB is unavailable'));
      return new Promise((resolve, reject) => {
        const request = indexedDB.open('fight-the-horde-saves', 1);
        let blocked = false;
        request.onupgradeneeded = () => request.result.createObjectStore('saves');
        request.onerror = () => reject(request.error);
        request.onblocked = () => {
          blocked = true;
          reject(new Error('Save database is blocked by another tab'));
        };
        request.onsuccess = () => {
          const db = request.result;
          if (blocked) {
            db.close();
            return;
          }
          try {
            const transaction = db.transaction('saves', change ? 'readwrite' : 'readonly');
            const store = transaction.objectStore('saves');
            const operation = store.get('slots');
            let next;
            let failure;
            if (change) {
              operation.onsuccess = () => {
                try {
                  next = change(operation.result);
                  const expected = JSON.stringify(next);
                  store.put(next, 'slots').onsuccess = () => {
                    const verification = store.get('slots');
                    verification.onsuccess = () => {
                      if (JSON.stringify(verification.result) !== expected) transaction.abort();
                    };
                  };
                } catch (error) {
                  failure = error;
                  transaction.abort();
                }
              };
            }
            transaction.oncomplete = () => {
              db.close();
              resolve(change ? next : operation.result);
            };
            transaction.onabort = () => {
              db.close();
              reject(failure || transaction.error || new Error('Save transaction aborted'));
            };
          } catch (error) {
            db.close();
            reject(error);
          }
        };
      });
    }

    refresh(fallback, local = this.readLocalSaveData()) {
      const latest = fallback && fallback.revision > local.revision ? fallback : local;
      if (latest.revision >= this.data.revision) this.data = latest;
      return latest;
    }

    async sync() {
      let fallback;
      try {
        if (this.getIndexedDB()) fallback = await this.accessDatabase();
      } catch (error) {
        this.log('WARN', 'Unable to read IndexedDB saves', error.message);
      }
      return this.refresh(fallback);
    }

    readSlots() {
      return this.data.slots;
    }

    commit(change) {
      const pending = this.queue.then(async () => {
        try {
          const prepare = latest => {
            if (latest.revision < this.data.revision) throw new Error('Latest saves are unavailable; retry before overwriting them');
            return { ...change(latest), revision: Math.max(Date.now(), latest.revision + 1) };
          };
          const writeDatabase = () => this.accessDatabase(fallback => prepare(this.refresh(fallback)));
          const locks = this.getLocks();
          this.data = locks?.request
            ? await locks.request(this.slotsKey, async () => {
              const next = prepare(await this.sync());
              try {
                const serialized = JSON.stringify(next);
                this.setLocalValue(this.slotsKey, serialized);
                if (this.getLocalStorageValue(this.slotsKey) !== serialized) throw new Error('Stored save does not match the snapshot');
                return next;
              } catch (error) {
                this.log('WARN', 'Local save unavailable; trying IndexedDB', error.message);
                return writeDatabase();
              }
            })
            : await writeDatabase();
          return true;
        } catch (error) {
          this.log('ERROR', 'Unable to persist saves', error.message);
          return false;
        }
      });
      this.queue = pending;
      return pending;
    }
  }

  root.FTHSaveStorage = SaveStorage;
})(window);

/**
 * TraceLock — Serializes access to the browser-global Chrome Tracing API.
 * 
 * Chrome's Tracing.start/Tracing.end are browser-level, NOT page-level.
 * Only one CDP session can trace at a time. This lock ensures workers
 * take turns using the tracing API.
 */
export default class TraceLock {
    constructor() {
        this.locked = false;
        this.queue = [];
    }

    /**
     * Acquire exclusive tracing access. Returns a promise that resolves
     * when the lock is granted.
     */
    acquire() {
        return new Promise((resolve) => {
            if (!this.locked) {
                this.locked = true;
                resolve();
            } else {
                this.queue.push(resolve);
            }
        });
    }

    /**
     * Release the lock, granting it to the next waiter in the queue.
     */
    release() {
        if (this.queue.length > 0) {
            const next = this.queue.shift();
            // Keep locked = true, transfer ownership
            next();
        } else {
            this.locked = false;
        }
    }
}

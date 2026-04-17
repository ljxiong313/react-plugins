import { EventBus, EventCallback } from './eventBus';

describe('EventBus', () => {
  let eventBus: EventBus;

  beforeEach(() => {
    eventBus = new EventBus();
  });

  afterEach(() => {
    eventBus.removeAllListeners();
  });

  describe('on', () => {
    it('should register an event listener', () => {
      const callback = jest.fn();
      eventBus.on('test', callback);
      eventBus.emit('test', 'data');

      expect(callback).toHaveBeenCalledWith('data');
    });

    it('should allow multiple listeners for the same event', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      eventBus.on('test', callback1);
      eventBus.on('test', callback2);
      eventBus.emit('test', 'data');

      expect(callback1).toHaveBeenCalledWith('data');
      expect(callback2).toHaveBeenCalledWith('data');
    });

    it('should return an unsubscribe function', () => {
      const callback = jest.fn();
      const unsubscribe = eventBus.on('test', callback);

      unsubscribe();
      eventBus.emit('test', 'data');

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('once', () => {
    it('should only trigger the listener once', () => {
      const callback = jest.fn();
      eventBus.once('test', callback);

      eventBus.emit('test', 'data1');
      eventBus.emit('test', 'data2');

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith('data1');
    });

    it('should return an unsubscribe function', () => {
      const callback = jest.fn();
      const unsubscribe = eventBus.once('test', callback);

      unsubscribe();
      eventBus.emit('test', 'data');

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('off', () => {
    it('should remove a specific listener', () => {
      const callback = jest.fn();
      eventBus.on('test', callback);
      eventBus.off('test', callback);
      eventBus.emit('test', 'data');

      expect(callback).not.toHaveBeenCalled();
    });

    it('should not affect other listeners', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      eventBus.on('test', callback1);
      eventBus.on('test', callback2);
      eventBus.off('test', callback1);
      eventBus.emit('test', 'data');

      expect(callback1).not.toHaveBeenCalled();
      expect(callback2).toHaveBeenCalledWith('data');
    });
  });

  describe('emit', () => {
    it('should not throw if no listeners are registered', () => {
      expect(() => {
        eventBus.emit('test', 'data');
      }).not.toThrow();
    });

    it('should handle errors in listeners gracefully', () => {
      const errorCallback = jest.fn(() => {
        throw new Error('Listener error');
      });
      const normalCallback = jest.fn();

      eventBus.on('test', errorCallback);
      eventBus.on('test', normalCallback);

      // Should not throw
      expect(() => {
        eventBus.emit('test', 'data');
      }).not.toThrow();

      expect(errorCallback).toHaveBeenCalled();
      expect(normalCallback).toHaveBeenCalled();
    });

    it('should pass undefined data if not provided', () => {
      const callback = jest.fn();
      eventBus.on('test', callback);
      eventBus.emit('test');

      expect(callback).toHaveBeenCalledWith(undefined);
    });
  });

  describe('listenerCount', () => {
    it('should return 0 for events with no listeners', () => {
      expect(eventBus.listenerCount('test')).toBe(0);
    });

    it('should return the correct count of listeners', () => {
      eventBus.on('test', jest.fn());
      eventBus.on('test', jest.fn());

      expect(eventBus.listenerCount('test')).toBe(2);
    });
  });

  describe('eventNames', () => {
    it('should return an empty array when no events are registered', () => {
      expect(eventBus.eventNames()).toEqual([]);
    });

    it('should return all registered event names', () => {
      eventBus.on('event1', jest.fn());
      eventBus.on('event2', jest.fn());

      const names = eventBus.eventNames();
      expect(names).toContain('event1');
      expect(names).toContain('event2');
      expect(names).toHaveLength(2);
    });
  });

  describe('removeAllListeners', () => {
    it('should remove all listeners', () => {
      const callback = jest.fn();
      eventBus.on('test1', callback);
      eventBus.on('test2', callback);

      eventBus.removeAllListeners();
      eventBus.emit('test1', 'data');
      eventBus.emit('test2', 'data');

      expect(callback).not.toHaveBeenCalled();
    });
  });
});

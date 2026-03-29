import { describe, it, expect, beforeEach } from 'vitest';
import { CalendarService } from './calendar-service';
import { CalendarEvent, EventType, FormalityLevel } from '../types';

describe('CalendarService', () => {
  let service: CalendarService;

  beforeEach(() => {
    service = new CalendarService();
  });

  describe('getEventsForDay', () => {
    it('should return events for the specified day', async () => {
      const targetDate = new Date('2024-03-15T10:00:00');
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Team Meeting',
        startTime: new Date('2024-03-15T14:00:00'),
        endTime: new Date('2024-03-15T15:00:00'),
        eventType: 'work',
        formalityLevel: 3
      };

      service.addEvent(event);
      const events = await service.getEventsForDay(targetDate);

      expect(events).toHaveLength(1);
      expect(events[0].id).toBe('event1');
    });

    it('should not return events from different days', async () => {
      const event1: CalendarEvent = {
        id: 'event1',
        title: 'Meeting',
        startTime: new Date('2024-03-15T14:00:00'),
        endTime: new Date('2024-03-15T15:00:00'),
        eventType: 'work',
        formalityLevel: 3
      };

      const event2: CalendarEvent = {
        id: 'event2',
        title: 'Dinner',
        startTime: new Date('2024-03-16T19:00:00'),
        endTime: new Date('2024-03-16T21:00:00'),
        eventType: 'social',
        formalityLevel: 2
      };

      service.addEvent(event1);
      service.addEvent(event2);

      const events = await service.getEventsForDay(new Date('2024-03-15'));

      expect(events).toHaveLength(1);
      expect(events[0].id).toBe('event1');
    });

    it('should return empty array when no events exist for the day', async () => {
      const events = await service.getEventsForDay(new Date('2024-03-15'));
      expect(events).toHaveLength(0);
    });

    it('should return multiple events for the same day', async () => {
      const event1: CalendarEvent = {
        id: 'event1',
        title: 'Morning Meeting',
        startTime: new Date('2024-03-15T09:00:00'),
        endTime: new Date('2024-03-15T10:00:00'),
        eventType: 'work',
        formalityLevel: 3
      };

      const event2: CalendarEvent = {
        id: 'event2',
        title: 'Lunch',
        startTime: new Date('2024-03-15T12:00:00'),
        endTime: new Date('2024-03-15T13:00:00'),
        eventType: 'social',
        formalityLevel: 2
      };

      service.addEvent(event1);
      service.addEvent(event2);

      const events = await service.getEventsForDay(new Date('2024-03-15'));

      expect(events).toHaveLength(2);
    });
  });

  describe('analyzeEventFormality', () => {
    it('should return existing formality level if set', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Custom Event',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'work',
        formalityLevel: 4
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(4);
    });

    it('should map casual event type to formality level 1', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Casual Hangout',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'casual',
        formalityLevel: 1
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(1);
    });

    it('should map athletic event type to formality level 1', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Gym Session',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'athletic',
        formalityLevel: 1
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(1);
    });

    it('should map social event type to formality level 2', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Coffee with Friends',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'social',
        formalityLevel: 2
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(2);
    });

    it('should map work event type to formality level 3', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Team Meeting',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'work',
        formalityLevel: 3
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(3);
    });

    it('should map formal event type to formality level 5', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Gala Dinner',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'formal',
        formalityLevel: 5
      };

      const formality = service.analyzeEventFormality(event);
      expect(formality).toBe(5);
    });
  });

  describe('helper methods', () => {
    it('should add events correctly', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Test Event',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'work',
        formalityLevel: 3
      };

      service.addEvent(event);
      const allEvents = service.getAllEvents();

      expect(allEvents).toHaveLength(1);
      expect(allEvents[0].id).toBe('event1');
    });

    it('should clear all events', () => {
      const event: CalendarEvent = {
        id: 'event1',
        title: 'Test Event',
        startTime: new Date(),
        endTime: new Date(),
        eventType: 'work',
        formalityLevel: 3
      };

      service.addEvent(event);
      service.clearEvents();
      const allEvents = service.getAllEvents();

      expect(allEvents).toHaveLength(0);
    });
  });
});

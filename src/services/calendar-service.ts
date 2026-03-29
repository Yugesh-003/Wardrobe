import { CalendarEvent, EventType, FormalityLevel } from '../types';

/**
 * CalendarService manages calendar event retrieval and analysis
 * for outfit recommendation purposes.
 */
export class CalendarService {
  private events: CalendarEvent[] = [];

  /**
   * Retrieves all calendar events for a specific day
   * @param date The date to query events for
   * @returns Promise resolving to array of calendar events
   */
  async getEventsForDay(date: Date): Promise<CalendarEvent[]> {
    // Normalize the input date to start of day for comparison
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Filter events that occur on the target date
    return this.events.filter(event => {
      const eventStart = new Date(event.startTime);
      return eventStart >= targetDate && eventStart < nextDay;
    });
  }

  /**
   * Analyzes a calendar event to determine its formality level
   * Maps event types to appropriate formality levels based on context
   * @param event The calendar event to analyze
   * @returns The formality level (1-5) for the event
   */
  analyzeEventFormality(event: CalendarEvent): FormalityLevel {
    // If the event already has a formality level set, return it
    if (event.formalityLevel) {
      return event.formalityLevel;
    }

    // Map event types to formality levels
    const formalityMap: Record<EventType, FormalityLevel> = {
      'casual': 1,      // Very casual, relaxed settings
      'athletic': 1,    // Sports and exercise activities
      'social': 2,      // Social gatherings, casual meetups
      'work': 3,        // Standard business/work environment
      'formal': 5       // Formal events, ceremonies, galas
    };

    return formalityMap[event.eventType];
  }

  /**
   * Adds an event to the calendar (for testing/demo purposes)
   * @param event The event to add
   */
  addEvent(event: CalendarEvent): void {
    this.events.push(event);
  }

  /**
   * Clears all events from the calendar (for testing purposes)
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * Gets all events (for testing purposes)
   */
  getAllEvents(): CalendarEvent[] {
    return [...this.events];
  }
}

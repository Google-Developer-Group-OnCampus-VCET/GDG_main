import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  cleanupTestRegistrations,
  computeFeedbackStats,
  createEvent,
  createRegistration,
  deleteEvent,
  getDatabase,
  getLocalEventFeedback,
  submitVerifiedFeedbackAsync,
} from "@/lib/db";

describe("Verified Attendee Feedback System", () => {
  const testSlug = `test-feedback-ws-${Date.now()}`;
  const attendeeEmail = `feedback.test.${Date.now()}@vcet.edu.in`;
  let passRef = "";

  beforeAll(() => {
    cleanupTestRegistrations();
    getDatabase().prepare("DELETE FROM event_feedback WHERE event_slug LIKE 'test-feedback-%'").run();
    getDatabase().prepare("DELETE FROM events WHERE slug LIKE 'test-feedback-%'").run();

    createEvent({
      title: "Feedback Verification Test Workshop",
      slug: testSlug,
      startsAt: "2026-12-04T10:00:00+05:30",
      capacity: 50,
    });

    const created = createRegistration(testSlug, {
      fullName: "Test Verified Participant",
      email: attendeeEmail,
      phone: "+91 90000 33333",
      agreedToCoc: true,
    });
    if (created.success) {
      passRef = created.registration.referenceId;
    }
  });

  afterAll(() => {
    getDatabase().prepare("DELETE FROM event_feedback WHERE event_slug LIKE 'test-feedback-%'").run();
    cleanupTestRegistrations();
    deleteEvent(testSlug);
  });

  it("rejects unknown email or pass reference IDs", async () => {
    const res = await submitVerifiedFeedbackAsync(testSlug, {
      identifier: "nobody-not-on-roster@example.com",
      overallRating: 5,
      favoriteDayOrTopic: "Day 4 · Security & Skills",
      highlightTakeaway: "Great security session!",
      wouldRecommend: true,
    });

    expect(res.success).toBe(false);
    expect(res.code).toBe("ATTENDEE_NOT_FOUND");
  });

  it("accepts verified attendee via pass reference ID and blocks duplicate attempt via email", async () => {
    expect(passRef).not.toBe("");

    const first = await submitVerifiedFeedbackAsync(testSlug, {
      identifier: passRef.toLowerCase(),
      overallRating: 5,
      favoriteDayOrTopic: "Day 4 · Security & Skills",
      favoriteSpeaker: "Dhruv Jain",
      highlightTakeaway: "Loved the security audit and real-world architecture breakdown.",
      improvementSuggestion: "More time for live demos!",
      wouldRecommend: true,
    });

    expect(first.success).toBe(true);
    expect(first.verifiedAttendee?.fullName).toBe("Test Verified Participant");
    expect(first.verifiedAttendee?.registrationId).toBe(passRef);

    // Same participant retrying via email instead of Pass ID must be detected as already submitted
    const duplicate = await submitVerifiedFeedbackAsync(testSlug, {
      identifier: attendeeEmail.toUpperCase(),
      overallRating: 4,
      favoriteDayOrTopic: "Overall 4-Day Journey",
      highlightTakeaway: "Duplicate attempt",
      wouldRecommend: true,
    });

    expect(duplicate.success).toBe(false);
    expect(duplicate.code).toBe("ALREADY_SUBMITTED");

    const list = getLocalEventFeedback(testSlug);
    expect(list).toHaveLength(1);
    expect(list[0].attendeeEmail).toBe(attendeeEmail.toLowerCase());

    const stats = computeFeedbackStats(list);
    expect(stats.totalResponses).toBe(1);
    expect(stats.averageRating).toBe(5);
    expect(stats.recommendPercent).toBe(100);
  });
});

function escapeIcsText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/**
 * Generates a direct Google Calendar creation URL for a full wedding day.
 */
export function buildGoogleCalendarUrl(calendar) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: calendar.title,
    dates: `${calendar.startUtc}/${calendar.endUtc}`,
    details: calendar.description,
    location: calendar.location,
    ctz: 'Asia/Kolkata',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Triggers a browser download of an RFC 5545 .ics calendar event file.
 */
export function downloadIcsFile(calendar, uidSuffix = 'wedding') {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pooja & Mayank Shubh Vivah//Wedding Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uidSuffix}-${calendar.startUtc}@poojamayank2027`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${calendar.startUtc}`,
    `DTEND:${calendar.endUtc}`,
    `SUMMARY:${escapeIcsText(calendar.title)}`,
    `DESCRIPTION:${escapeIcsText(calendar.description)}`,
    `LOCATION:${escapeIcsText(calendar.location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = calendar.icsFilename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

type SheetName = 'rsvp' | 'wish';

type SheetPayload = Record<string, string | number>;
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzDlDVAulZTVTpyDPysy4hfzho_H0LGVm6gJTwdicfQyjw9Yd2S8xA983b6xpYX9lxE/exec";
export async function submitToGoogleSheet(sheet: SheetName, payload: SheetPayload): Promise<void> {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('Missing GOOGLE_SCRIPT_URL');
  }

  const body = new URLSearchParams();
  body.append('sheet', sheet);
  body.append('payload', JSON.stringify(payload));

  // Google Apps Script web apps often run cross-origin without CORS headers.
  // no-cors still sends the request, but the response is opaque to the browser.
  await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: body.toString(),
  });
}

export interface RsvpRow {
  timestamp: string;
  fullName: string;
  guests: number;
  dietaryNotes: string;
}

export async function fetchRsvps(): Promise<RsvpRow[]> {
  const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=rsvps&t=${Date.now()}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to load RSVPs');
  return (data.rows as Record<string, unknown>[]).map((r) => ({
    timestamp: String(r['Timestamp'] ?? ''),
    fullName: String(r['Full Name'] ?? ''),
    guests: Number(r['Guests'] ?? 0) || 0,
    dietaryNotes: String(r['Dietary Notes'] ?? ''),
  }));
}

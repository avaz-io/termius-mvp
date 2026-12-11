/**
 * Event type a device sends once when it switches on "This is me". The stats
 * leave out every event and feedback with that device's visitor id.
 * (Shared by the browser tracker and the server-side stats.)
 */
export const TEAM_DEVICE_EVENT = "team_device";

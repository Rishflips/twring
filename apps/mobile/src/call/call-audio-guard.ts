/**
 * A live call owns the phone's audio session (play and record). A voice sample, a Listen or a voice
 * note switches it to another category and the call goes silent (TWRING-APP-J, TWRING-APP-7), so
 * each one refuses while a call is live and says what to do instead.
 */
export const HANG_UP_TO_HEAR_SAMPLE = 'Hang up to hear a sample';
export const HANG_UP_TO_LISTEN = 'Hang up to listen';
export const HANG_UP_TO_RECORD = 'Hang up to record a voice note';

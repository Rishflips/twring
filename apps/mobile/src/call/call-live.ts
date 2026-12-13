import { isActive } from '@twring/contracts';

import { callController, useCallView } from './session';

/** Whether a call is live now (from the app's one call controller). Read at the moment of use. */
export function isCallLive(): boolean {
  const controller = callController();
  return controller !== undefined && isActive(controller.getView().call);
}

/** The same, for a screen that shows it. */
export function useCallLive(): boolean {
  return isActive(useCallView().call);
}

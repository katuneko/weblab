import { PlatformLogger } from './PlatformApi';

export const createLogger = (moduleId: string): PlatformLogger => {
  return (event, detail) => {
    // Keep logging simple but structured to aid debugging and future server forwarding.
    // eslint-disable-next-line no-console
    console.log(`[${moduleId}] ${event}`, detail ?? '');
  };
};

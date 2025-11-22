import { PlatformApi } from './PlatformApi';
import { createHttpApi } from './HttpImpl';
import { createLogger } from './LoggerImpl';
import { LocalStorageImpl } from './StorageImpl';
import { createUiApi } from './UiImpl';

export const createPlatformApi = (moduleId: string): PlatformApi => {
  return {
    moduleId,
    storage: new LocalStorageImpl(moduleId),
    log: createLogger(moduleId),
    ui: createUiApi(),
    http: createHttpApi(),
  };
};

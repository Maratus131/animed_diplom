import { AuthorizationStatus } from "../const.ts";

export type AuthorizationStatusType = typeof AuthorizationStatus[keyof typeof AuthorizationStatus];

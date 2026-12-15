import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { evaluateLicenseValidation, isDeviceKeyLimitReached, MAX_ACTIVE_KEYS_PER_DEVICE } from "./license";

const future = new Date("2027-09-01T00:00:00.000Z");
const now = new Date("2026-08-21T00:00:00.000Z");
const deviceA = "device-hash-a";
const deviceB = "device-hash-b";

describe("multi-key device binding", () => {
  it("limits one device to two active license keys", () => {
    expect(MAX_ACTIVE_KEYS_PER_DEVICE).toBe(2);
    expect(isDeviceKeyLimitReached(0)).toBe(false);
    expect(isDeviceKeyLimitReached(1)).toBe(false);
    expect(isDeviceKeyLimitReached(2)).toBe(true);
  });

  it("lets a device revalidate a key whose primary device is someone else", () => {
    const row = { status: "active" as const, expiresAt: future, boundDeviceId: deviceA, maxDevices: 5 };
    expect(evaluateLicenseValidation(row, deviceB, now, true)).toEqual({
      success: true,
      status: "valid",
      message: "License is valid for this device.",
    });
  });

  it("still rejects a stranger on a single-slot key it is not bound to", () => {
    const row = { status: "active" as const, expiresAt: future, boundDeviceId: deviceA, maxDevices: 1 };
    expect(evaluateLicenseValidation(row, deviceB, now, false)).toEqual({
      success: false,
      status: "device_mismatch",
      message: "License key is bound to a different device.",
    });
  });

  it("treats an existing binding as valid even on a single-slot key", () => {
    const row = { status: "active" as const, expiresAt: future, boundDeviceId: deviceA, maxDevices: 1 };
    expect(evaluateLicenseValidation(row, deviceA, now, true).status).toBe("valid");
  });

  it("keeps expiry and revocation ahead of any binding decision", () => {
    const expired = { status: "active" as const, expiresAt: new Date("2026-01-01T00:00:00.000Z"), boundDeviceId: deviceA, maxDevices: 5 };
    const revoked = { status: "revoked" as const, expiresAt: future, boundDeviceId: deviceA, maxDevices: 5 };
    expect(evaluateLicenseValidation(expired, deviceB, now, true).status).toBe("expired");
    expect(evaluateLicenseValidation(revoked, deviceB, now, true).status).toBe("invalid");
  });

  it("defaults to the single-binding rule when no binding state is supplied", () => {
    const row = { status: "active" as const, expiresAt: future, boundDeviceId: deviceA, maxDevices: 1 };
    expect(evaluateLicenseValidation(row, deviceB, now).status).toBe("device_mismatch");
  });
});

describe("multi-key device binding schema", () => {
  const schema = readFileSync(resolve(process.cwd(), "drizzle/schema.ts"), "utf8");
  const migration = readFileSync(resolve(process.cwd(), "drizzle/0002_multi_key_device_binding.sql"), "utf8");

  it("no longer marks deviceHash globally unique", () => {
    expect(schema).not.toContain('varchar("deviceHash", { length: 128 }).notNull().unique()');
  });

  it("scopes uniqueness to the license and device pair", () => {
    expect(schema).toContain("uniqueIndex(\"device_bindings_license_device_unique\").on(table.licenseKeyId, table.deviceHash)");
    expect(migration).toContain("CREATE UNIQUE INDEX `device_bindings_license_device_unique` ON `device_bindings` (`licenseKeyId`,`deviceHash`)");
  });

  it("drops the old global unique index and keeps deviceHash indexed", () => {
    expect(migration).toContain("DROP INDEX `device_bindings_deviceHash_unique`");
    expect(migration).toContain("CREATE INDEX `device_bindings_device_hash_idx` ON `device_bindings` (`deviceHash`)");
  });
});

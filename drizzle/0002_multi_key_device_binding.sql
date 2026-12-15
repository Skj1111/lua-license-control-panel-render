ALTER TABLE `device_bindings` DROP INDEX `device_bindings_deviceHash_unique`;
--> statement-breakpoint
CREATE UNIQUE INDEX `device_bindings_license_device_unique` ON `device_bindings` (`licenseKeyId`,`deviceHash`);
--> statement-breakpoint
CREATE INDEX `device_bindings_device_hash_idx` ON `device_bindings` (`deviceHash`);

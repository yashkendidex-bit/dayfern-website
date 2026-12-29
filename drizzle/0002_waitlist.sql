CREATE TABLE `waitlist_counts` (
	`day` text NOT NULL,
	`scope` text NOT NULL,
	`event` text NOT NULL,
	`source` text NOT NULL,
	`device` text NOT NULL,
	`placement` text NOT NULL,
	`total` integer NOT NULL,
	PRIMARY KEY(`day`, `scope`, `event`, `source`, `device`, `placement`)
);
--> statement-breakpoint
ALTER TABLE `early_access` ADD `removal_hash` text;
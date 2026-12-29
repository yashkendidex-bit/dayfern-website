CREATE TABLE `early_access` (
	`email` text PRIMARY KEY NOT NULL,
	`mac` integer NOT NULL,
	`windows` integer NOT NULL,
	`joined_at` integer NOT NULL,
	`consent` text NOT NULL
);

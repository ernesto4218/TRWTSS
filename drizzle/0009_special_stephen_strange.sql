CREATE TABLE `history` (
	`id` text PRIMARY KEY NOT NULL,
	`program` text,
	`category` text,
	`authors` text,
	`raw_response` text,
	`clean_response` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);

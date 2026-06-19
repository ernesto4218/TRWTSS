CREATE TABLE `thesis` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`authors` text NOT NULL,
	`adviser` text NOT NULL,
	`category` text NOT NULL,
	`year` integer NOT NULL,
	`abstract` text NOT NULL,
	`keywords` text,
	`file_key` text NOT NULL,
	`file_name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);

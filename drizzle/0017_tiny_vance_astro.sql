CREATE TABLE `engine_controls` (
	`id` text PRIMARY KEY NOT NULL,
	`engine` integer NOT NULL,
	`recency` integer DEFAULT 1 NOT NULL,
	`depth` text NOT NULL,
	`scope` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `engine_output` (
	`id` text PRIMARY KEY NOT NULL,
	`topics_out` integer DEFAULT 5 NOT NULL,
	`confidence_score` integer DEFAULT 60 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `engine_similarity` (
	`id` text PRIMARY KEY NOT NULL,
	`cut_off` integer DEFAULT 5 NOT NULL,
	`compare_against` text,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `engine_stop_words` (
	`id` text PRIMARY KEY NOT NULL,
	`word` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `engine_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`template` text NOT NULL,
	`updated_at` integer NOT NULL
);

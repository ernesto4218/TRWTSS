CREATE TABLE `engine_config` (
	`id` text PRIMARY KEY DEFAULT 'default' NOT NULL,
	`engine_enabled` integer DEFAULT true NOT NULL,
	`recency_years` integer DEFAULT 5 NOT NULL,
	`analysis_depth` text DEFAULT 'abstracts' NOT NULL,
	`scope_mode` text DEFAULT 'per_department' NOT NULL,
	`overused_threshold` integer DEFAULT 25 NOT NULL,
	`gap_threshold` integer DEFAULT 5 NOT NULL,
	`weight_frequency` integer DEFAULT 40 NOT NULL,
	`weight_recency` integer DEFAULT 30 NOT NULL,
	`weight_demand` integer DEFAULT 30 NOT NULL,
	`similarity_threshold` integer DEFAULT 75 NOT NULL,
	`similarity_scope` text DEFAULT 'both' NOT NULL,
	`suggestions_per_student` integer DEFAULT 5 NOT NULL,
	`min_confidence_score` integer DEFAULT 60 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `engine_stop_word` (
	`id` text PRIMARY KEY NOT NULL,
	`word` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `engine_stop_word_unique` ON `engine_stop_word` (`word`);--> statement-breakpoint
CREATE TABLE `engine_template` (
	`id` text PRIMARY KEY NOT NULL,
	`template` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `engine_template_unique` ON `engine_template` (`template`);
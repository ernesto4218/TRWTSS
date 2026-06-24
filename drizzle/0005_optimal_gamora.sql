CREATE TABLE `thesis_keyword` (
	`thesis_id` text NOT NULL,
	`keyword_id` text NOT NULL,
	PRIMARY KEY(`thesis_id`, `keyword_id`),
	FOREIGN KEY (`thesis_id`) REFERENCES `thesis`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`keyword_id`) REFERENCES `keyword`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `thesis` DROP COLUMN `keywords`;
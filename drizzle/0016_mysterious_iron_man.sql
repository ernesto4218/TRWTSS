DROP TABLE `engine_config`;--> statement-breakpoint
DROP TABLE `engine_stop_word`;--> statement-breakpoint
DROP TABLE `engine_template`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_thesis` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`program` text DEFAULT 'N/A',
	`authors` text NOT NULL,
	`adviser` text NOT NULL,
	`category_id` text,
	`year` integer NOT NULL,
	`introduction` text,
	`abstract` text,
	`limitations` text,
	`file_key` text,
	`file_name` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `category`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_thesis`("id", "title", "program", "authors", "adviser", "category_id", "year", "introduction", "abstract", "limitations", "file_key", "file_name", "created_at", "updated_at") SELECT "id", "title", "program", "authors", "adviser", "category_id", "year", "introduction", "abstract", "limitations", "file_key", "file_name", "created_at", "updated_at" FROM `thesis`;--> statement-breakpoint
DROP TABLE `thesis`;--> statement-breakpoint
ALTER TABLE `__new_thesis` RENAME TO `thesis`;--> statement-breakpoint
PRAGMA foreign_keys=ON;
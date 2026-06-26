PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_history` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text,
	`program` text,
	`category` text,
	`keywords` text,
	`raw_response` text,
	`clean_response` text,
	`context` text,
	`selected_topic` text,
	`state` text DEFAULT 'pending',
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_history`("id", "account_id", "program", "category", "keywords", "raw_response", "clean_response", "context", "selected_topic", "state", "created_at", "updated_at") SELECT "id", "account_id", "program", "category", "keywords", "raw_response", "clean_response", "context", "selected_topic", "state", "created_at", "updated_at" FROM `history`;--> statement-breakpoint
DROP TABLE `history`;--> statement-breakpoint
ALTER TABLE `__new_history` RENAME TO `history`;--> statement-breakpoint
PRAGMA foreign_keys=ON;
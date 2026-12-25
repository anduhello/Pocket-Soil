CREATE TABLE `dailyWanderFeedback` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`bookmarkId` text NOT NULL,
	`action` text NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`bookmarkId`) REFERENCES `bookmarks`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `dailyWanderFeedback_userId_createdAt_idx` ON `dailyWanderFeedback` (`userId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `dailyWanderFeedback_userId_bookmarkId_idx` ON `dailyWanderFeedback` (`userId`,`bookmarkId`);
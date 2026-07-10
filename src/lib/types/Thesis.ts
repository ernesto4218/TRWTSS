export type Thesis = {
	id: string;
	title: string;
	authors: string;
	adviser: string;
	categoryId: string;
	year: number;
	abstract: string;
	keywords: string | null;
	fileKey: string | null;
	fileName: string | null;
	createdAt: Date;
	updatedAt: Date;
};

export type Thesis = {
	id: string;
	title: string;
	authors: string;
	adviser: string;
	categoryId: string;
	year: number;
	abstract: string;
	keywords: string | null;
	fileKey: string;
	fileName: string;
	createdAt: Date;
	updatedAt: Date;
};

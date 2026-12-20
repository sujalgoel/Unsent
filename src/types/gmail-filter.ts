// A Gmail filter as the API stores it (users.settings.filters).
export interface FilterCriteria {
	from?: string;
	to?: string;
	subject?: string;
	query?: string;
	negatedQuery?: string;
	hasAttachment?: boolean;
	excludeChats?: boolean;
	size?: number;
	sizeComparison?: 'larger' | 'smaller';
}

export interface FilterAction {
	addLabelIds?: string[];
	removeLabelIds?: string[];
	forward?: string;
}

export interface GmailFilter {
	id?: string;
	criteria: FilterCriteria;
	action: FilterAction;
}

// A filter with label names instead of ids: the shape of a filters file.
export interface NamedFilter {
	id?: string;
	criteria: FilterCriteria;
	action: { addLabels?: string[]; removeLabels?: string[]; forward?: string };
}
